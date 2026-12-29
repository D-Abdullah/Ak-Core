# Splits a shell command into the simple commands it runs, one per line, for guard-bash.sh.
#
# It reads quotes, $( ), backticks, parentheses, comments, redirects and here-documents the way a shell does, so that
# text inside quotes is not taken for a command and a command on its own line is not missed. It is no full shell
# parser: a command put together from variables is not seen.
#
# Output: quotes and redirects are gone. The file that a redirect writes stands on a line of its own behind the sign
# \027, before its command. A blank or a sign with a meaning for the shell that stood in quotes becomes one control
# character, so a quoted text stays one word. The guard turns it back with `tr` (same order as in MARKS). \030 stands in
# front of a part of a word that the shell fills in: $( ), backticks, or "$x" in double quotes.
# The body of a here-document is data and left out, unless a shell reads it. With an unquoted end word the shell still
# runs $( ) and backticks in it, so those are read.
# Exit code 3: a quote, a parenthesis or a here-document was left open, so the split cannot be trusted.
# Run it with LC_ALL=C.

BEGIN {
  SIGNS = " \t\n;|&()<>#`{}!$"
  MARKS = "\001\002\003\004\005\006\007\010\016\017\020\021\022\023\024\025"
}
{ text = text $0 "\n" }

function mark(ch,   at) { at = index(SIGNS, ch); return at ? substr(MARKS, at, 1) : ch }
function add(ch) { buf[depth] = buf[depth] ch }
function finish(   line, rest) {
  line = buf[depth]; buf[depth] = ""
  # `>file` is a file that is written, `><file` one that is only read.
  for (rest = line; match(rest, />[^ \t]*/); rest = substr(rest, RSTART + RLENGTH))
    if (RLENGTH > 1 && substr(rest, RSTART + 1, 1) != "<") print "\027" substr(rest, RSTART + 1, RLENGTH - 1)
  gsub(/>[^ \t]*/, " ", line)
  if (line ~ /[^ \t]/) print line
}
# kind: "c" commands, "d" text in double quotes. closer: the sign that ends it. math: inside (( )), where << is no
# here-document.
function open(kind, closer, math) { depth++; type[depth] = kind; ends[depth] = closer; sums[depth] = math; buf[depth] = "" }
function close_quote(   inner) { inner = buf[depth]; depth--; if (inner == "") empty_word(); add(inner) }
# '' and "" that stand alone are a word too: `git config core.hooksPath ''` sets a value.
function empty_word() {
  if (buf[depth] ~ /(^|[ \t])$/ && substr(text, i + 1, 1) ~ /[ \t\n;|&)`]/) add("\026")
}

# Reads the end word of a here-document that starts at `at`; returns the place after it.
function heredoc(at,   ch, word, tabs, quote, plain) {
  if (substr(text, at, 1) == "-") { tabs = 1; at++ }
  while (substr(text, at, 1) ~ /[ \t]/) at++
  for (; at <= size; at++) {
    ch = substr(text, at, 1)
    if (quote != "") { if (ch == quote) quote = ""; else word = word ch; continue }
    if (ch == "'" || ch == "\"") { quote = ch; plain = 1; continue }
    if (ch == "\\") { plain = 1; continue }
    if (ch ~ /[ \t\n;|&()<>`]/) break
    word = word ch
  }
  waiting++; endword[waiting] = word; striptabs[waiting] = tabs; isplain[waiting] = plain
  isshell[waiting] = (buf[depth] ~ /(^|[ \t\/])(ba|z|da|k)?sh([ \t]|$)/)
  return at
}
# Called behind a line end: jumps over the bodies that start here.
function skip_bodies(at,   n, stop, line, body) {
  for (n = 1; n <= waiting; n++) {
    if (isshell[n]) break
    body = ""
    for (;;) {
      if (at > size) { broken = 1; break }
      stop = index(substr(text, at), "\n")
      line = substr(text, at, stop - 1); at += stop
      if (striptabs[n]) sub(/^\t+/, "", line)
      if (line == endword[n]) break
      body = body line "\n"
    }
    # Read at the end, as one text in double quotes.
    if (!isplain[n] && body ~ /[$][(]|`/) { gsub(/"/, "", body); text = text ": \"" body "\"\n"; size = length(text) }
  }
  waiting = 0
  return at
}

END {
  size = length(text); depth = 0; open("c", "", 0)
  for (i = 1; i <= size; i++) {
    ch = substr(text, i, 1); two = substr(text, i, 2)

    if (type[depth] == "d") {
      if (ch == "\"") close_quote()
      else if (ch == "\\") { i++; ch = substr(text, i, 1); if (ch != "\n") add(mark(ch)) }
      else if (two == "$(") { add("\030_"); i++; open("c", ")", 0) }
      else if (ch == "`") { add("\030_"); open("c", "`", 0) }
      else if (ch == "$" && substr(text, i + 1, 1) ~ /[A-Za-z0-9_{@*#?!$-]/) add("\030" mark(ch))
      else add(mark(ch))
      continue
    }

    if (ch == "\\") { i++; ch = substr(text, i, 1); if (ch != "\n") add(mark(ch)) }
    else if (ch == "'") {
      escapes = (buf[depth] ~ /[$]$/); if (escapes) sub(/[$]$/, "", buf[depth])
      if (substr(text, i + 1, 1) == "'") { i++; empty_word(); continue }
      for (i++; i <= size; i++) {
        ch = substr(text, i, 1)
        if (ch == "'") break
        if (escapes && ch == "\\") { i++; ch = substr(text, i, 1) }
        add(mark(ch))
      }
      if (i > size) broken = 1
    }
    else if (ch == "\"") { sub(/[$]$/, "", buf[depth]); open("d", "", 0) }
    else if (two == "$(") { add("\030_"); i++; open("c", ")", sums[depth] || substr(text, i + 1, 1) == "(") }
    else if (ch == "`" && ends[depth] == "`") { finish(); depth-- }
    else if (ch == "`") { add("\030_"); open("c", "`", 0) }
    else if (ch == "(") { finish(); open("c", ")", sums[depth] || two == "((") }
    else if (ch == ")") { finish(); if (ends[depth] == ")") depth-- }
    else if (ch == "#" && buf[depth] ~ /(^|[ \t])$/) { while (i < size && substr(text, i + 1, 1) != "\n") i++ }
    else if (ch == "<" && two == "<<" && substr(text, i, 3) != "<<<" && !sums[depth]) { i = heredoc(i + 2) - 1 }
    # `bash <<< 'text'` runs the text as `bash -c 'text'` does.
    else if (substr(text, i, 3) == "<<<" && buf[depth] ~ /(^|[ \t\/])(ba|z|da|k)?sh([ \t]|$)/) { add(" -c "); i += 2; while (substr(text, i + 1, 1) ~ /[ \t]/) i++ }
    else if (ch == "<" || ch == ">" || two == "&>") {
      sub(/(^|[ \t])[0-9]+$/, " ", buf[depth]); add(ch == "<" && two != "<>" ? " ><" : " >")
      while (substr(text, i + 1, 1) ~ /[<>&|]/) i++
      if (substr(text, i + 1, 2) ~ /^![ \t]/) i++  # zsh: `>! file` writes over a file
      while (substr(text, i + 1, 1) ~ /[ \t]/) i++
    }
    else if (ch == "\n") { finish(); i = skip_bodies(i + 1) - 1 }
    else if (ch == ";" || ch == "|" || ch == "&") finish()
    else add(ch)
  }
  if (depth != 1) broken = 1
  while (depth > 0) { finish(); depth-- }
  exit broken ? 3 : 0
}
