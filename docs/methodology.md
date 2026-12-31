# What the desk counts

[English overview](../README.md) · [हिंदी गाइड](../README.hi.md)

The desk separates discovery, case review and a reporter’s personal work. When citing a result, record the source, retrieval date, coverage period, filters and denominator.

| Layer | Origin | Editorial use |
| --- | --- | --- |
| News | [RSS source configuration](../tools/watch.json) and [collector](../tools/update.mjs) | Headlines and links are unreviewed leads. They do not enter case counts automatically. |
| Court records | Linked Supreme Court judgments and High Court metadata | Open the original document. High Court titles are omitted from the collected data to reduce identification risk. The directory links to 25 High Courts. |
| Case patterns | [Curated cases](../data/cases.csv) and accepted changes from the verified branch | A selected reporting sample. Compare like periods and account for missing records. |
| Justice statistics | [Annual figures](../data/years.csv) and [state figures](../data/states.csv) | Pending figures for 2021 and 2022 are estimates. Verify denominators before comparing states. |
| Personal research | Browser storage | Export backups separately. Sending an issue to GitHub is a separate public action. |

## How the reader works

The [reader](../src/engine.js) matches [phrases and patterns](../tools/rules.json) against extracted pages. For example, an order mentioning “ex parte” can surface a question about notice. The term could occur in a quotation or an argument that the judge rejected. Check the operative paragraphs before describing the result.

OCR can misread names and numbers. Compare dates, amounts, negation and page references with the original. [Translation checks](../src/mt.js) catch some inconsistencies. Direct translation models are bundled for Hindi, Bengali, Marathi, Urdu, Tamil and Telugu. The interface language list is broader.

## Updates and corrections

The [update workflow](../.github/workflows/update.yml) schedules checks at minutes 13 and 43 each hour. GitHub can delay runs. The scheduled High Court refresh checks for data at least five hours old. A recent check does not guarantee a new order. The live indicator uses a two-and-a-half-hour window.

The [case workflow](../.github/workflows/verify.yml) uses [validation rules](../tools/verify.mjs) to check the submission format and evidence fields. The owner can submit a valid case directly or approve another person’s suggestion. These checks cannot establish the accuracy of a report. [Suggest a correction](../CONTRIBUTING.md#correct-a-case).

## Credits

- [Indian Supreme Court Judgments](https://github.com/vanga/indian-supreme-court-judgments) and [Indian High Court Judgments, Dattam Labs](https://registry.opendata.aws/indian-high-court-judgments/) are credited under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) in the project documentation. The desk selects records, extracts metadata, adds topic indicators and omits High Court titles. Retain attribution and identify changes when reusing the datasets. Check the source terms for individual documents.
- [PDF.js](../vendor/pdf/LICENSE) and [Tesseract.js](../vendor/ocr/LICENSE.md) include their own notices. Retain associated notices for OCR data and bundled files.
- [Bergamot](../vendor/mt/LICENSE) and [Firefox Translations models](https://github.com/mozilla/firefox-translations-models) have separate licensing. See the notices in the vendor directory and upstream model documentation.
- Fonts use the SIL Open Font License. See [Anek](../fonts/OFL-Anek.txt), [Tiro](../fonts/OFL-Tiro.txt) and [Noto Naskh](../fonts/OFL-NotoNaskh.txt).
