# Sentinel: Password Auditing Tool

A small web page that rates a password as you type, explains what makes it weak and checks whether it has appeared in a known data breach.

## Features

- Strength score and estimated crack time from [zxcvbn](https://github.com/dropbox/zxcvbn)
- Plain feedback about repeats, sequences, keyboard patterns, dates and common words
- Breach check with the [Pwned Passwords](https://haveibeenpwned.com/Passwords) range API
- Simple and advanced modes, dark and light themes

## Privacy

The password stays in the browser. For the breach check, only the first 5 characters of its SHA-1 hash are sent, and the matching is done locally.

## Run it

Open `index.html` in a browser. The breach check needs an internet connection.

## Credits

`resources/zxcvbn.js` is zxcvbn by Dropbox (MIT) and `resources/sha.js` is [jsSHA](https://github.com/Caligatio/jsSHA) by Brian Turek (BSD). The rest is project code.
