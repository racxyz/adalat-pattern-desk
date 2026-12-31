<div align="center">
  <img src="icons/192.png" width="72" alt="">
  <h1>Adalat Pattern Desk</h1>
  <p><strong>अदालत पैटर्न डेस्क</strong> · A reporting tool for Indian courts</p>
  <p><a href="https://racxyz.github.io/adalat-pattern-desk/?lang=en"><b>Open in English</b></a> &nbsp; · &nbsp; <a href="https://racxyz.github.io/adalat-pattern-desk/?lang=hi"><b>हिंदी में खोलें</b></a> &nbsp; · &nbsp; <a href="README.hi.md">हिंदी गाइड</a> &nbsp; · &nbsp; <a href="https://raw.githubusercontent.com/racxyz/adalat-pattern-desk/live/rss.xml">RSS</a></p>
</div>

Read a court order, find the passage behind a reporting lead and compare it with other cases. Journalists and researchers anywhere can use the desk in a browser without signing in. Its court coverage and legal references focus on **India**.

[![English dashboard with a fictional court order and a link to try the sample](docs/dashboard.jpg)](https://racxyz.github.io/adalat-pattern-desk/?lang=en)

## Try a three-page order

1. [Open the desk](https://racxyz.github.io/adalat-pattern-desk/?lang=en) and choose **No PDF? Try a sample order**. The example is fictional.
2. Open **Order made without hearing the other side**. Compare the highlighted phrase on page 1 with the original passage.
3. Ask what reason the judge recorded and when the other side will be heard. Choose **Add to research** to keep the lead in your browser.

![The sample reader pairs a question with its page number, the matched text and a relevant constitutional provision](docs/reader.jpg)

## Where to start

| Reporting question | Open | What to check |
| --- | --- | --- |
| What changed in court today? | [Courts](https://racxyz.github.io/adalat-pattern-desk/?lang=en#/courts) | Follow a Supreme Court judgment link or use the High Court case number to check the record. |
| Which words in an order deserve a second look? | [Read an order](https://racxyz.github.io/adalat-pattern-desk/?lang=en#/read) | Use a PDF, scan, photo or pasted text. Compare the extract with the page image. |
| Have similar notices appeared before? | [Cases](https://racxyz.github.io/adalat-pattern-desk/?lang=en#/cases) · [Patterns](https://racxyz.github.io/adalat-pattern-desk/?lang=en#/explore) | Compare timelines, parties, courts and outcomes. Check how the cases were selected. |
| Where can I investigate caste and access to justice? | [Justice](https://racxyz.github.io/adalat-pattern-desk/?lang=en#/justice) | Review leads on reservation and the SC/ST Act alongside the underlying sources. |
| How do I keep my notes? | [My file](https://racxyz.github.io/adalat-pattern-desk/?lang=en#/file) | Save cases, draft a Right to Information request and export a backup before clearing browser data. |

## Choose a language

[हिन्दी](https://racxyz.github.io/adalat-pattern-desk/?lang=hi) · [English](https://racxyz.github.io/adalat-pattern-desk/?lang=en) · [বাংলা](https://racxyz.github.io/adalat-pattern-desk/?lang=bn) · [मराठी](https://racxyz.github.io/adalat-pattern-desk/?lang=mr) · [తెలుగు](https://racxyz.github.io/adalat-pattern-desk/?lang=te) · [தமிழ்](https://racxyz.github.io/adalat-pattern-desk/?lang=ta) · [ગુજરાતી](https://racxyz.github.io/adalat-pattern-desk/?lang=gu) · [اردو](https://racxyz.github.io/adalat-pattern-desk/?lang=ur) · [ಕನ್ನಡ](https://racxyz.github.io/adalat-pattern-desk/?lang=kn) · [ଓଡ଼ିଆ](https://racxyz.github.io/adalat-pattern-desk/?lang=or) · [മലയാളം](https://racxyz.github.io/adalat-pattern-desk/?lang=ml) · [ਪੰਜਾਬੀ](https://racxyz.github.io/adalat-pattern-desk/?lang=pa) · [অসমীয়া](https://racxyz.github.io/adalat-pattern-desk/?lang=as) · [नेपाली](https://racxyz.github.io/adalat-pattern-desk/?lang=ne)

The menus and reporting prompts support 14 languages. Some sections use Hindi or English. Full-text translation has narrower coverage and may require an initial model download. If an older installation opens in the previous language, use the language selector in the top bar.

## Before you publish

- **Check the original.** A rule match suggests a question. Confirm the text, date, later orders and each party’s response. A count by judge or state cannot establish bias.
- **Check the sample.** RSS headlines are unverified and excluded from case patterns. The selected cases do not represent every Indian court proceeding. Pending figures for 2021 and 2022 are estimates.
- **Protect sources.** The built-in order reader processes files on your device. Live feeds and model downloads use the network. Public GitHub issues can expose everything you submit. Keep protected identities, private orders and unpublished notes out of issues and external translation services.

[Sources and methodology](docs/methodology.md) · [Correction process](CONTRIBUTING.md#correct-a-case) · [Private reporting](SECURITY.md)

## Run locally

The repository includes the built web app. With Git and Python 3 installed, run these commands from a terminal.

~~~sh
git clone --depth 1 https://github.com/racxyz/adalat-pattern-desk.git
cd adalat-pattern-desk
python3 -m http.server 8000 --bind 127.0.0.1
~~~

Open [the local English desk](http://127.0.0.1:8000/?lang=en). On Windows, use `py -3` in place of `python3`. The checkout includes OCR and translation assets. Live updates require connectivity.

[Rebuild and test](CONTRIBUTING.md#build-and-test) · [Adapt for another jurisdiction](CONTRIBUTING.md#adapt-the-desk) · [Read the in-app guide](https://racxyz.github.io/adalat-pattern-desk/?lang=en#/guide)

## Credits and license

Created and maintained by [Rajan Chaudhary](https://github.com/racxyz), journalist and author.

The [MIT License](LICENSE) covers the original application code, scripts, tests and documentation text. Keep its copyright and permission notice when redistributing them. External libraries, models, fonts, court documents, datasets, news content, images and branding are outside this grant. See [source credits and licenses](docs/methodology.md#credits).
