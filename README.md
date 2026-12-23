# Shape-adaptive longest palindromic substring

Entry for [First to Pass: Longest Palindromic Substring](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95) on make.fun.

![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)
![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/muhammadaldy198/quiet-radii-5274/rank.svg)
![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/muhammadaldy198/quiet-radii-5274/reward.svg)

`main.ts` reads the single `.in` file from the input directory and
writes one answer per line to the matching `.out` file: the length of
the line's longest palindromic substring, bytes compared exactly.

Mechanism: shape-adaptive dispatch. Short lines and lines whose
sampled bytes show little repetition use centre expansion under a
budget of successful comparisons; repetitive or periodic lines use
linear odd/even radii over the raw bytes, as does any line whose
budget runs out. No sentinel characters are inserted, so symbols
such as `^`, `#` and `$` in a line are ordinary bytes.
