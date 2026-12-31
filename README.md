# Terciman reader

**[Try the reader](https://fahimf1.github.io/terciman_reader/)** · **[See how it works](https://fahimf1.github.io/terciman_reader/explainer.html)**

Reads printed pages of *Terciman*, the Crimean Tatar newspaper of Ismail Gasprinsky (Bakhchysarai, 1883 to 1918), and types them out in the same Arabic letters. It does not convert to Latin letters or translate.

- `docs/index.html`: the reader. Photo in, searchable text out. Works without internet
- `docs/explainer.html`: how it works, with an animated film in seven steps

Made by **Fahim Karim**, with assistance from Claude AI on the code and the typed text.

**Status: early test. No expert has checked the answers yet.**

This is separate from the Arebica reader. It started from a copy of that model.

## First results

Two columns (86 lines, 464 words) of issue 98, 1 May 1913. No page of that issue was used in training.

| Model | Letters wrong | Words wrong |
|---|---|---|
| General Arabic Tesseract | 28.9% | 84.7% |
| Arebica model, untouched | 5.6% | 34.5% |
| **Terciman model 1** | **1.2%** | **6.9%** |

Read these with care:

- The answers were typed from the pictures by an AI, before any model read them. No fluent reader has reviewed them.
- Training used 7 columns (323 lines) from issues 87, 88, 89 and 97. All are April 1913 and use the same type as the test.
- Letters that look the same are counted as the same. Punctuation, line-break marks and ornaments are not scored.
- These scores were measured with the desktop tool. Inside the web page the model gets 1.4% of letters and 8.0% of words wrong on the same lines.
- Headings, adverts, price lists and Russian text are not covered.
- The older type, used before spring 1913, reads worse.

## Build the pages

```bash
npm install tesseract.js@7.0.0 tesseract.js-core@7.0.0 @fontsource/amiri @fontsource/alegreya
python3 web/build.py node_modules web/curve.json
```

## License and credit

- **Code:** MIT. Keep the copyright notice in every copy.
- **Model** (`model/terciman.traineddata`): [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Free for non-commercial use, with credit. Details are in [`model/LICENSE.md`](model/LICENSE.md).
- **Commercial use of the model or of the reader page:** needs a separate license from Fahim Karim. Please [ask first](https://github.com/FahimF1/terciman_reader/issues).
- **Other people's work** keeps its own license. See [`THIRD_PARTY.md`](THIRD_PARTY.md).

If you publish something you read with this tool, please credit it:

> Read with the Terciman reader by Fahim Karim, github.com/FahimF1/terciman_reader

## Source

The pages come from the open archive of IRCICA, Istanbul: https://openaccess.ircica.org/collections/f5639b96-4ac7-4604-8114-3b6a832ca30c. No scans are kept in this repository, and no typed text from them apart from a few example lines. This is an independent research project, with thanks to IRCICA.
