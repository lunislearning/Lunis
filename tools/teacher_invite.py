"""Make a one-time invite code for a new TEACHER account.

Teacher sign-up is invite-only once the first teacher exists, so students can't make
themselves teacher accounts. A signed-in teacher can make a code from the dashboard
(Class tab -> Invite a teacher). If no teacher can sign in (for example the only one
forgot their password), whoever runs the Lunis server can make one here:

    python tools/teacher_invite.py

The code works once and expires after 7 days.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "app"))
os.chdir(os.path.join(os.path.dirname(HERE), "app"))
import server as S  # noqa: E402

inv = S.new_teacher_invite("server admin")
print("Teacher invite code: %s   (one use, expires %s)" % (inv["code"], inv["expires"]))
