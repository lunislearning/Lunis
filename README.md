# Lunis

<img src="docs/assets/logo.png" alt="Lunis" width="120">

Lunis is an offline learning server for schools with no reliable internet.

You install it on one Linux or Windows computer. That computer runs a web app, an AI
tutor, and a translator, all locally, and broadcasts its own Wi-Fi. Students connect
to it from tablets, phones, or laptops and open it in a browser. Nothing is installed
on the student devices, and nothing needs an internet connection once the server is set up.

## Non-commercial use

Lunis is built to be given away. It is meant for schools and learning centres that
cannot pay for software. It is not to be sold, and it is not to be used to make money.

Two separate things back that up.

**The project's intent.** Lunis exists for zero financial gain. Please do not charge
for it, fold it into a paid product or service, or sell hardware with it preinstalled as
a paid feature.

**The lesson licence.** The video lessons are Khan Academy material under CC BY-NC-SA 4.0.
That licence prohibits commercial use outright, and it binds anyone who installs Lunis
with the lessons no matter what else they have been told. It also requires that Khan
Academy is credited and that anything adapted from the lessons carries the same licence.

If you want to use any part of this commercially, do not. Ask Khan Academy directly about
the lessons, and talk to us about the rest.

## Who it is for

- Schools and learning centres with no internet, or internet that is only good enough
  for a one time download.
- Places running on donated or older hardware.
- Teachers who want to see what their students actually did, without a cloud account
  and without student data leaving the building.

## Features

- **Reading Hub.** 85 illustrated books sorted into reading levels from kindergarten
  to grade 8, with a comprehension quiz for each one.
- **Homework Helper.** A chat tutor that answers questions in plain language, powered
  by a language model running on the server itself.
- **Video lessons.** 127 maths lessons for grades K to 8 with captions.
- **Lesson quizzes.** A short quiz attached to each video lesson.
- **Ask about this lesson.** A question box on each lesson that answers using that
  lesson's transcript.
- **Unit tests.** Longer tests covering a whole topic.
- **Teacher tests.** Teachers can build their own tests, assign them to students, and
  see the results.
- **Teacher dashboard.** Class overview, per student progress, and test results.
- **Classes and join codes.** Students join a class with a short code. Teachers
  approve or reject requests.
- **Stars, ranks and badges.** Earned by passing quizzes and reading books.
- **Games.** Three short games that open with ranks. Plays are earned by learning.
- **Read aloud.** Text on screen can be spoken out loud for early readers.
- **Four languages.** English, French, German, and Spanish across the whole
  interface, including the books and the tutor.
- **Accounts and progress.** Each student has a login, and their progress is stored
  on the server.

![The student home screen, with stars, rank and the four places to go](docs/assets/screenshots/student-home.webp)

![Lunis on a phone: home, a lesson, the Reading Hub and games](docs/assets/screenshots/phones.webp)

More pictures of every part are under [Usage](#usage). The class, students and scores in
them are made up for the pictures.

## Device tiers

Everything except the AI tutor is fast on any machine, because it is just files sent
over a local network. The tutor is what decides which tier you need.

| | Low | Medium | High |
|---|---|---|---|
| CPU | 2 cores, no AVX2 | 4 cores with AVX2 | 8 cores or more |
| RAM | 4 GB | 8 GB | 16 GB |
| Free storage | 4 GB | 8 GB | 8 GB |
| First answer after boot | about 2 minutes | about 2 minutes | under 1 minute |
| Simple question | 30 to 60 s | about 30 s | under 10 s |
| "Why" question | 45 to 90 s | about 45 s | 10 to 20 s |
| 5 students at once, worst case | 2 to 4 minutes | about 2 minutes | under 1 minute |
| Class size that stays comfortable | 3 to 5 | 5 to 10 | 15 or more |

The Medium column is the reference machine: an Intel i5-3317U with 4 threads and
8 GB of RAM, which is a 2012 laptop, running Qwen2.5-3B-Instruct at Q4_K_M. On that
machine the model takes about 111 seconds to load on the first question after boot,
then answers single questions in 27 to 45 seconds. With 5 students asking at the same
time, answers average 75 seconds and the slowest takes about 119 seconds. Nothing
fails under that load, it just queues.

Two things matter more than the rest when choosing a machine:

- **RAM over cores.** The model needs about 2.5 GB resident. If it does not fit, the
  machine starts swapping and answers take minutes instead of seconds.
- **AVX2.** A CPU without it runs the model at roughly half speed. Most machines from
  2013 onward have it.

Storage adds up to about 2.6 GB: 1.9 GB for the model, 570 MB for the video lessons,
and 90 MB for the app and books.

## Requirements

- **One computer** to be the server: a laptop or PC running **Windows 10 or 11** or
  **Ubuntu**. 8 GB of memory is comfortable, 4 GB works.
- **Internet during the install only** (about 2.5 GB to download). After that, none.
- Students need only a phone, tablet, Chromebook or laptop with a web browser.

## Install

Plug the computer in and leave about 30 to 60 minutes for the install. Most of that
is downloading.

### Windows

1. Download **[LunisSetup.exe](https://github.com/lunislearning/Lunis/releases/latest/download/LunisSetup.exe)**.
2. Double-click it. If Windows says *"Windows protected your PC"*, click
   **More info**, then **Run anyway**.
3. Pick your language and follow the steps. When Windows asks for permission, click **Yes**.
4. The last page shows the **Wi-Fi name**, the **password** and the **address**.
   Write them on the board.

![The Windows setup: welcome, Wi-Fi name and password, progress, and the last page](docs/assets/screenshots/windows-setup.webp)

### Ubuntu

1. Download **[lunis-installer-ubuntu.run](https://github.com/lunislearning/Lunis/releases/latest/download/lunis-installer-ubuntu.run)**.
2. Open **Terminal** and type:

   ```bash
   bash ~/Downloads/lunis-installer-ubuntu.run
   ```

3. Pick your language, choose the Wi-Fi name and password, and type your computer's
   password when it asks.
4. At the end it shows the **Wi-Fi name**, the **password** and the **address**.
   Write them on the board.

That's all. Lunis starts by itself every time the computer is turned on.

Setting up a classroom with no internet at all, or installing from the source code?
See [docs/WINDOWS_SERVER.md](docs/WINDOWS_SERVER.md) (Windows) or
[docs/SERVER_SETUP.md](docs/SERVER_SETUP.md) (Ubuntu).

### First run

1. Open the address the installer printed, in a browser on the server itself or on
   any device on the same network.
2. If it asks for the school's language, pick one and press Continue. The installers
   normally set this already.
3. Choose "Create an account" and make yourself a teacher account with a username and
   a password. Keep the password somewhere safe, since it is what gets you into the
   teacher dashboard.
4. Create your first class from the dashboard. It is given an access code.
5. Give students the access code and the address.

![Choosing the language on first run](docs/assets/screenshots/first-run.webp)

### Connecting student devices

The server makes its own Wi-Fi, so no router and no internet are needed.

1. On the student's device, join the Wi-Fi the installer showed (**Lunis** unless you
   chose another name) with its password.
2. If the phone warns that the network has no internet, choose **Stay connected**.
3. Open the browser and go to the address: `http://lunis.lan`. If that does
   not open, use `http://10.42.0.1:8090` on an Ubuntu server or
   `http://192.168.137.1:8090` on a Windows server.

A Windows server takes up to 8 devices at once. For more, or if the computer has no
Wi-Fi, use any Wi-Fi router (it needs no internet) and open `http://<server-ip>:8090`.

## Usage

### For students

**Signing in.**
On the welcome screen a student picks "I'm a Student", then either signs in with a
username and password or creates an account. To join a class they enter the join code
the teacher gave them. The teacher approves the request from the dashboard, and after
that the student sees their class work.

![Student sign in](docs/assets/screenshots/student-sign-in.webp)

**Reading Hub.**
Books are grouped by reading level, from kindergarten up to grade 8. A student picks
a level, then a book cover. The book opens one spread at a time, with the picture and
the text for that page together, and arrows to move forward and back. There is a read
aloud button for students who are still learning to decode words.

At the end of a book there is a short comprehension quiz, written for that book.
Passing it earns a star and counts toward a badge.

![The Reading Hub, showing books grouped by level](docs/assets/screenshots/reading-hub.webp)

![A book open in the reader (Girl called Norah, African Storybook Project, CC BY 4.0)](docs/assets/screenshots/book-reader.webp)

![The quiz at the end of a book](docs/assets/screenshots/book-quiz.webp)

**Homework Helper.**
This is the chat tutor. The student opens it and taps a subject, and the question box
appears.

The student types a question in their own words, in whichever language the interface
is set to, and the tutor answers. The conversation stays on screen, so a student can
ask a follow up without repeating themselves. The New question button starts again with
another subject.

Answers take time. On the reference machine a simple question takes about 30 seconds
and a "why" question about 45 seconds, and the first question after the server boots
takes around two minutes while the model loads. A thinking indicator is shown the
whole time.

![Choosing a subject in the Homework Helper](docs/assets/screenshots/homework-helper.webp)

![The Homework Helper answering a maths question](docs/assets/screenshots/homework-answer.webp)

**Video lessons.**
Lessons are laid out as a path, one unit at a time, with the next lesson marked. Each
lesson plays with captions. Under the video the student can ask a question that is
answered using that lesson's transcript, then take a short quiz.

Lesson titles are listed even when the video files are not installed, because the
lesson list is part of the app. If a lesson will not play, the videos have not been
downloaded yet. See "Lesson videos" above.

![The maths path, showing the next lesson](docs/assets/screenshots/lesson-path.webp)

![A lesson with captions, and its steps: watch, quiz, done](docs/assets/screenshots/lesson.webp)

![A lesson quiz](docs/assets/screenshots/lesson-quiz.webp)

**Tests.**
Tests a teacher has assigned appear on the student's home screen. A test is a list of
questions. Multiple choice answers are marked as soon as the test is submitted, and any
written feedback from the teacher appears with the result.

**Stars, ranks and badges.**
Passing quizzes and reading books earns stars. Stars raise a student's rank, from Spark
to Galaxy, and badges mark progress along the way.

![The achievements screen](docs/assets/screenshots/achievements.webp)

**My games.**
Three short games open as a student reaches new ranks. Each round uses one play, and
plays are earned by passing quizzes and reaching ranks, up to a daily limit. The teacher
sets the rules or turns games off.

![The games screen](docs/assets/screenshots/games.webp)

![Playing Night Flight](docs/assets/screenshots/game-night-flight.webp)

**Changing language.**
The language selector switches the whole interface, the books, and the tutor between
English, French, German, and Spanish. A student's choice is remembered.

![The home screen in French, Spanish and German](docs/assets/screenshots/languages.webp)

### For teachers

**The dashboard.**
Sign in with your teacher account. The dashboard has three sections: Students, Tests and
Class. The top of the Students section shows who is active, who needs help, and which
lesson is hardest today.

![The teacher dashboard](docs/assets/screenshots/teacher-dashboard.webp)

**Teacher accounts.**
The first teacher account is made freely. After that, a new teacher needs an invite code,
which an existing teacher creates under Class, Invite a teacher. This stops students from
making teacher accounts.

**Classes and students.**
Create a class and it is given an access code. Share that code with the class. Students
who enter it appear as requests, and you approve or reject each one. You can also add a
student directly, remove a student, and make a new code if the old one has been shared
too widely.

**Progress.**
Open a student to see the lessons they watched, the books they finished and their quiz
scores.

![One student's progress](docs/assets/screenshots/student-progress.webp)

**Tests.**
Build a test by writing questions and answers, then assign it to a grade or to specific
students. Results show what each student answered, right or wrong, question by question,
and you can write feedback that the student sees with their result. Notifications tell
you when work has been handed in.

![The Tests section](docs/assets/screenshots/teacher-tests.webp)

![Building a test](docs/assets/screenshots/build-a-test.webp)

![Test results, question by question and student by student](docs/assets/screenshots/test-results.webp)

**Games and awards.**
Under Class you choose the score needed for an award, how many plays each award gives,
the daily limit, and whether games are on.

![The Class section, with the rules for games and awards](docs/assets/screenshots/class-rules.webp)

## Content sources

The educational content is not written by this project except where noted. It comes
from three outside sources, all of which allow redistribution.

**Reading books, 85 titles under `books/`.**

| Source | Titles | Licence |
|---|---|---|
| African Storybook Project, via Global ASP | 30 | CC BY 4.0 |
| Pratham Books / StoryWeaver, via Global ASP | 25 | CC BY 4.0 |
| Project Gutenberg | 30 | Public domain |

Every book keeps its own author, illustrator, source URL, and licence in its data
file, and the app shows that credit on the book itself. The African Storybook and
Pratham titles are illustrated picture books. The Project Gutenberg titles are
classic chapter books such as *Alice's Adventures in Wonderland*, *The Jungle Book*,
and *Peter Pan*.

- <https://www.africanstorybook.org>
- <https://storyweaver.org.in>
- <https://www.gutenberg.org>

**Video lessons, 127 titles.**
Maths lessons for grades K to 8 from **Khan Academy**, with their captions. These are
licensed CC BY-NC-SA 4.0, which means they may be shared and adapted with credit, but
not sold and not relicensed. They are downloaded during installation rather than
stored in this repository, because that licence is not the same as the MIT licence on
the Lunis code.

- <https://www.khanacademy.org>

**Quizzes, lesson notes, and unit tests.**
Written for this project. The quiz questions, the short notes on each lesson, and the
unit tests are original, though they follow the lessons they accompany.

**Translations.**
The menus, lesson titles and lesson descriptions in French, German, and Spanish are
stored with the app. Many books use AI-assisted translations, and the translator is named
in each book's data file. LibreTranslate, running on the server, covers what is left.
The English text is the original in every case, except where a book's own credits say
otherwise.

Full licence details for every source are in [NOTICE.md](NOTICE.md).

## Troubleshooting

**The first answer takes about two minutes, then later ones are quicker.**
The model is being loaded into memory on the first question after the server starts.
It stays loaded after that.

**Every answer takes minutes, not just the first.**
Usually not enough memory. Run `free -g` on the server. If very little is free, the
model is being swapped in and out of RAM. 8 GB is comfortable, 4 GB is tight.

**Students cannot reach the server.**
Check that the device is on the same Wi-Fi. On the server, run `hostname -I` to
confirm the address, and check that a firewall is not blocking port 8090. Some
networks stop devices from talking to each other, which blocks this entirely; running
the server as its own hotspot avoids that.

**Students can't see the Lunis Wi-Fi.**
On Ubuntu, run `nmcli connection show --active` and look for `Lunis-Hotspot`. On
Ubuntu Server the Wi-Fi card must be managed by NetworkManager; see
[docs/SERVER_SETUP.md](docs/SERVER_SETUP.md#8-let-students-connect-wifi-hotspot).
On Windows, `py server\lunis_service.py hotspot` shows the state and any error. Some
Wi-Fi cards can't run a hotspot at all; use a router.

**One phone's Chrome can't open the page, but another browser can.**
Android may keep Chrome off the local network. Allow **Nearby devices** (or "Local
network") in Chrome's app permissions, then close Chrome fully and reopen it. Right
after switching Wi-Fi, Chrome can also keep using the old network for a minute.

**The tutor says it is busy.**
The server answers two questions at a time and queues the rest. Under heavy use a
question can wait longer than the timeout. More memory and more cores help, and so
does a smaller group asking at once.

**Text stays in English after switching language.**
The menus are translated already. Other text is translated the first time each language
is used, so check the translator is running:

```bash
systemctl --user status lunis-translate
```

**The installer stops while building llama.cpp.**
Usually not enough memory to compile. Build it by hand with fewer parallel jobs:

```bash
cmake --build ~/llama.cpp/build -j 2
```

**The video lessons are missing.**
The download can fail on a weak connection. Everything else still works. Retry with:

```bash
python3 scripts/fetch_content.py --download
```

To install them on a machine with no internet, copy the bundle onto a USB stick and
point the script at it:

```bash
LUNIS_CONTENT_URL=file:///media/usb/lunis-content.tar.gz \
    python3 scripts/fetch_content.py --download
```

**Checking the services.**

```bash
systemctl --user status lunis lunis-llama lunis-translate
journalctl --user -u lunis -n 50
```

On Windows: `py server\lunis_service.py status`, and the logs in
`%LOCALAPPDATA%\Lunis\logs\`. More in
[docs/WINDOWS_SERVER.md](docs/WINDOWS_SERVER.md#troubleshooting).

## FAQ

**Does it need the internet?**
Only to install. After that, no.

**Does student data leave the machine?**
No. Accounts, progress, and answers are files on the server. There is no cloud
account and nothing is sent anywhere.

**Can I use it commercially?**
No. Lunis is meant for non-commercial use only, and the Khan Academy video lessons
it installs are licensed CC BY-NC-SA 4.0, which forbids commercial use. Do not sell
Lunis, charge for access to it, or build it into anything you sell. See
[NOTICE.md](NOTICE.md) for the licence on each part.

**Can I use a different model?**
Yes. Lunis talks to llama.cpp over its OpenAI compatible API, so you can point it
at another GGUF model by changing `llama_url` and `model` in `config.json`. A larger
model will be slower on the same hardware.

**Why one server instead of an app on each device?**
The model needs about 2.5 GB of memory to run. Cheap tablets cannot do that. One
reasonable machine can serve a whole class.

**How many students can one server handle?**
For reading, videos, and quizzes, dozens. The limit is the tutor. See the device
tiers above for the comfortable class size at each level.

**Can I add my own books or lessons?**
Yes. Books live in `books/`, one folder each, with a JSON file per language. Follow
the shape of an existing book.

## Getting help

- **Something broken, or a question:** open an issue at
  <https://github.com/lunislearning/Lunis/issues>. Include what you did,
  what happened, and the output of
  `journalctl --user -u lunis -n 50` if the server is involved.
- **Setting up a server in detail:** see [docs/SERVER_SETUP.md](docs/SERVER_SETUP.md)
  (Ubuntu) or [docs/WINDOWS_SERVER.md](docs/WINDOWS_SERVER.md) (Windows).
- **How the pieces fit together:** see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
- **Changing the code:** see [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md).

## Licence

The Lunis code is MIT. See [LICENSE](LICENSE).

The books and the video lessons are under their own licences, which MIT does not
cover. [NOTICE.md](NOTICE.md) lists every source and what it requires.
