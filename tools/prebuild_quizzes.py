"""Pre-build every quiz ahead of time so the app never writes one while a child waits.

Builds, for every video in the catalog, its question bank (data/quizbank/<id>.json)
and, for every English book, its fixed book quiz (data/bookquiz/<id>.json), using the
local model (llama.cpp on :8080) through the same code the server uses. Anything
already built is skipped, so it is safe to stop and run again; it picks up where it left off.

Run from the Lunis folder (the model must be running, i.e. Lunis started):
    python tools/prebuild_quizzes.py            # everything missing
    python tools/prebuild_quizzes.py --videos   # only video banks
    python tools/prebuild_quizzes.py --books    # only book quizzes

The process lowers its own priority so the app stays responsive while it runs.
"""
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(os.path.dirname(HERE), "app")
sys.path.insert(0, APP)
os.chdir(APP)


def lower_priority():
    try:
        if os.name == "nt":
            import ctypes
            BELOW_NORMAL = 0x00004000
            h = ctypes.windll.kernel32.GetCurrentProcess()
            ctypes.windll.kernel32.SetPriorityClass(h, BELOW_NORMAL)
        else:
            os.nice(10)
    except Exception:
        pass


def main():
    lower_priority()
    import server as S   # module import only; the HTTP server starts under __main__

    want_v = "--books" not in sys.argv
    want_b = "--videos" not in sys.argv
    t0 = time.time()

    if want_v:
        vids = [e["id"] for e in S.CATALOG]
        todo = [v for v in vids if not S.load_bank(v)]
        print("video banks: %d of %d to build" % (len(todo), len(vids)), flush=True)
        for i, vid in enumerate(todo, 1):
            t = time.time()
            bank = S.build_quiz_bank(vid)
            ok = bool(S.load_bank(vid))
            print("  [%d/%d] %s  %d questions  %s  %.0fs" % (
                i, len(todo), vid, len(bank), "saved" if ok else "NOT saved (too few)",
                time.time() - t), flush=True)

    if want_b:
        bids = sorted({bid for (bid, lang) in S.BOOK_DETAIL if lang == "en"})
        todo = [b for b in bids if not S.load_bookquiz(b)]
        print("book quizzes: %d of %d to build" % (len(todo), len(bids)), flush=True)
        for i, bid in enumerate(todo, 1):
            t = time.time()
            qs = S.build_bookquiz(bid)
            ok = bool(S.load_bookquiz(bid))
            print("  [%d/%d] %s  %d questions  %s  %.0fs" % (
                i, len(todo), bid, len(qs), "saved" if ok else "NOT saved (too few)",
                time.time() - t), flush=True)

    print("done in %.0f min" % ((time.time() - t0) / 60), flush=True)


if __name__ == "__main__":
    main()
