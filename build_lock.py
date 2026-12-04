# 기출 원문(_src/20NN-N.js)과 문제 그림(img/) -> 암호화(exams.enc · enc/*.enc)
#
#   python build_lock.py
#
# 왜 이렇게 하나:
#   기출 문항은 교재(PART 09 최신기출문제)에서 옮긴 것이라 공개 저장소에 평문으로 올리면 안 된다.
#   정적 호스팅(GitHub Pages)에서는 화면에 암호 칸을 두어도 파일 주소를 직접 치면 받아지므로
#   파일 자체를 AES-GCM 으로 암호화해 올리고, 브라우저(past.html)에서 WebCrypto 로 푼다.
#   (자동화설비 필기·반도체설비보전·신재생 등과 같은 방식)
#
# 무엇을 잠그고 무엇을 여는가:
#   잠근다 — 기출 회차 문항(_src/20NN-N.js)과 문제 그림(img/*.png)  = 교재 저작물
#   연다   — data.js ~ data5.js 의 자작 문항·개념 카드             = 직접 만든 것
#
# 암호 두 종류 (도구 공용 · _weekly/secret.json):
#   교사용 - 문구형, 만료 없음 (열면 그 주 학생 코드가 화면에 뜬다)
#   학생용 - 8자리 숫자, 그 주 월요일 ~ 다음 월요일 7일만
#
# 주의: _src/ 와 img/ 는 .gitignore 에 있다. 절대 커밋하지 말 것.
#       암호를 이 스크립트에 적어 두지 말 것 - 공개 저장소에 그대로 남는다.
#       그림 크롭은 _src/crop.py (원본 PDF 는 업무폴더에만 있다).
import io, os, re, json, gzip, base64, sys, secrets, subprocess
from datetime import date
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_weekly"))
import weekly                                   # 도구 공용 주간 코드

SRC = os.path.join(HERE, "_src")
IMG = os.path.join(HERE, "img")
ENC = os.path.join(HERE, "enc")
OUT = os.path.join(HERE, "exams.enc")
ITER = 200_000


def load_exams():
    files = sorted(f for f in os.listdir(SRC) if re.match(r"^\d{4}-\d+\.js$", f))
    if not files:
        raise SystemExit("_src/ 에 기출 회차 파일(YYYY-N.js)이 없습니다")
    js = "global.window=global;" + "".join(
        "require(%s);" % json.dumps(os.path.join(SRC, f).replace("\\", "/")) for f in files
    ) + "process.stdout.write(JSON.stringify(EXAMS3D))"
    r = subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        raise SystemExit("node 평가 실패:\n" + r.stderr)
    exams = json.loads(r.stdout)
    exams.sort(key=lambda e: (e["year"], e["round"]))
    for e in exams:
        for q in e["questions"]:
            if q.pop("crop", None):
                q["img"] = "%s-q%02d.png" % (e["key"], q["no"])
    return exams


def main():
    cfg = weekly.load()
    pw = cfg.get("teacher_pw")
    if not pw:
        raise SystemExit("교사용 암호가 없습니다 - _weekly/secret.json 에 teacher_pw 를 넣으세요")
    start = date.fromisoformat(cfg["epoch"])
    nweeks = cfg["weeks"]

    exams = load_exams()
    nq = sum(len(e["questions"]) for e in exams)
    payload = json.dumps({"v": 1, "exams": exams}, ensure_ascii=False, separators=(",", ":"))
    gz = gzip.compress(payload.encode("utf-8"), 9)

    # 1) 본문을 임의의 내용키(CK)로 한 번만 암호화
    CK = secrets.token_bytes(32)
    nonce = secrets.token_bytes(12)
    body = nonce + AESGCM(CK).encrypt(nonce, gz, None)

    # 2) 암호마다 CK 를 감싼다 (salt 공유 → 해제 시 PBKDF2 는 1회)
    salt = secrets.token_bytes(16)
    MASTER = base64.b64decode(cfg["secret"])

    def derive(p):
        return PBKDF2HMAC(algorithm=hashes.SHA256(), length=32,
                          salt=salt, iterations=ITER).derive(p.encode("utf-8"))

    def wrap(p, info):
        iv = secrets.token_bytes(12)
        blob = AESGCM(derive(p)).encrypt(iv, json.dumps(info).encode("utf-8"), None)
        return {"iv": base64.b64encode(iv).decode(), "blob": base64.b64encode(blob).decode()}

    ck_b64 = base64.b64encode(CK).decode()
    keys = [wrap(pw, {"ck": ck_b64, "exp": None, "role": "teacher", "label": "교사용",
                      "ms": base64.b64encode(MASTER).decode(),
                      "epoch": start.isoformat(), "weeks": nweeks, "prefix": cfg["prefix"]})]
    print("  키 감싸기 교사용 1개 + 학생용 %d주치 ..." % nweeks, end="", flush=True)
    sheet = weekly.weeks(cfg)
    for n, d0, d1, c in sheet:
        keys.append(wrap(c, {"ck": ck_b64, "nbf": d0.isoformat(), "exp": d1.isoformat(),
                             "role": "student", "label": d0.isoformat()}))
    sems = weekly.teacher_sems(cfg)                      # 학기 교사 코드 — 시크릿 없이 그 학기 학생 코드 표만
    for c, info in sems:
        keys.append(wrap(c, dict(info, ck=ck_b64)))
    print(" 완료 (+ 학기 교사 코드 %d학기 %s ~ %s)" % (len(sems), sems[0][1]["sem"], sems[-1][1]["sem"]))
    secrets.SystemRandom().shuffle(keys)

    # 3) 그림도 같은 CK 로. 문항이 실제로 쓰는 것만 굽는다.
    #    ⚠️ 다시 빌드하면 CK 가 바뀌므로 화면은 enc/이름.enc?b=<build> 로 불러 캐시를 피한다.
    build_id = secrets.token_hex(4)
    used = sorted({q["img"] for e in exams for q in e["questions"] if q.get("img")})
    if os.path.isdir(ENC):
        for f in os.listdir(ENC):
            os.remove(os.path.join(ENC, f))
    else:
        os.makedirs(ENC)
    missing = []
    for nm in used:
        p = os.path.join(IMG, nm)
        if not os.path.exists(p):
            missing.append(nm); continue
        iv = secrets.token_bytes(12)
        io.open(os.path.join(ENC, nm + ".enc"), "wb").write(
            iv + AESGCM(CK).encrypt(iv, io.open(p, "rb").read(), None))

    io.open(OUT, "w", encoding="utf-8").write(json.dumps({
        "v": 2, "cipher": "AES-GCM", "gz": True, "build": build_id,
        "rounds": [{"key": e["key"], "title": e["title"], "n": len(e["questions"])} for e in exams],
        "n": nq,
        "kdf": {"name": "PBKDF2", "hash": "SHA-256", "iter": ITER,
                "salt": base64.b64encode(salt).decode()},
        "data": base64.b64encode(body).decode(),
        "keys": keys,
    }, ensure_ascii=False))

    print("  기출 %d회차 · %d문항 · 원본 %dKB -> gzip %dKB -> exams.enc %dKB"
          % (len(exams), nq, len(payload.encode("utf-8")) // 1024, len(gz) // 1024,
             os.path.getsize(OUT) // 1024))
    print("  문제 그림 %d장 -> enc/  (빌드 표식 %s)" % (len(used) - len(missing), build_id))
    if missing:
        raise SystemExit("  ⚠ img/ 에 없는 그림: " + ", ".join(missing) + "  (python _src/crop.py 먼저)")
    cur = weekly.this_week(cfg)
    if cur:
        print("  이번 주 학생 코드: %s %s   (%s ~ %s)" % (cur[3][:4], cur[3][4:], cur[1], cur[2]))


if __name__ == "__main__":
    main()
