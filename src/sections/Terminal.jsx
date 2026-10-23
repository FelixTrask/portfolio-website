import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppState';
import { BIO, EMAIL, GITHUB_USER, PROJECTS, TOOLBOX } from '../data';

const PROMPT = 'felix@nova:~$';

const INTRO = [
  { kind: 'cmd', text: 'cat say_hi.txt' },
  { kind: 'out', text: 'got a cool project, a question about my code, or just want to talk rowing?' },
  { kind: 'out', text: 'my inbox is open. type `mail hello!` to write me, or `help` to poke around.' },
];

// A tiny pretend shell. It's the contact form, but more fun.
export default function Terminal() {
  const { toast, unlock, startStorm, toggleTheme } = useApp();
  const [lines, setLines] = useState(INTRO);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [cursor, setCursor] = useState(-1);
  const inputRef = useRef(null);
  const screenRef = useRef(null);

  useEffect(() => {
    screenRef.current?.scrollTo({ top: screenRef.current.scrollHeight });
  }, [lines]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      unlock('emailCopied');
      toast({ title: 'Copied', text: `${EMAIL} is on your clipboard.` });
      return true;
    } catch {
      toast({ title: "Couldn't copy", text: `It's ${EMAIL} — copy it by hand.` });
      return false;
    }
  };

  const openMail = (subject) => {
    const query = subject ? `?subject=${encodeURIComponent(subject)}` : '';
    window.location.href = `mailto:${EMAIL}${query}`;
  };

  const run = (raw) => {
    const text = raw.trim();
    const [cmd, ...rest] = text.split(/\s+/);
    const arg = rest.join(' ');
    const out = (t) => ({ kind: 'out', text: t });
    let result = [];

    switch (cmd?.toLowerCase()) {
      case '':
        break;
      case 'help':
        result = [
          'whoami          who is this guy',
          'ls              list projects',
          'cat about.txt   the long version',
          'skills          languages and tools i use',
          'mail [subject]  open your mail app to write me',
          'copy            copy my email address',
          'github          open my github',
          'bubbles         you know you want to',
          'theme           day / night sky',
          'clear           tidy up',
        ].map(out);
        break;
      case 'whoami':
        result = [out('felix trask — high school student & aspiring developer, northern virginia')];
        break;
      case 'ls':
        result = [out(PROJECTS.map((p) => p.file).join('   '))];
        break;
      case 'cat':
        result =
          arg === 'about.txt' || arg === 'about'
            ? BIO.map(out)
            : arg === 'say_hi.txt'
              ? INTRO.slice(1)
              : [out(`cat: ${arg || '(nothing)'}: no such file. try \`cat about.txt\``)];
        break;
      case 'skills':
        result = TOOLBOX.map((g) => out(`${g.group.toLowerCase().padEnd(10)} ${g.items.join(', ')}`));
        break;
      case 'mail':
      case 'email':
      case 'contact':
        result = [out(`opening your mail app → ${EMAIL}${arg ? ` (subject: "${arg}")` : ''}`)];
        openMail(arg);
        break;
      case 'copy':
        result = [out(`copying ${EMAIL} …`)];
        copyEmail();
        break;
      case 'github':
        result = [out(`opening github.com/${GITHUB_USER} …`)];
        window.open(`https://github.com/${GITHUB_USER}`, '_blank', 'noopener');
        break;
      case 'bubbles':
      case 'pop':
        result = [out('*blub blub blub*')];
        startStorm();
        break;
      case 'theme':
        result = [out('flipping the sky…')];
        toggleTheme();
        break;
      case 'sudo':
        result = [out('nice try. this incident will be reported to the fish.')];
        break;
      case 'clear':
        setLines([]);
        return;
      default:
        result = [out(`command not found: ${cmd}. try \`help\``)];
    }
    setLines((l) => [...l, { kind: 'cmd', text }, ...result]);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      run(input);
      if (input.trim()) setHistory((h) => [input, ...h].slice(0, 30));
      setInput('');
      setCursor(-1);
    } else if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const next = Math.min(cursor + 1, history.length - 1);
      setCursor(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = cursor - 1;
      setCursor(next);
      setInput(next >= 0 ? history[next] : '');
    }
  };

  return (
    <section id="contact" className="section section--narrow">
      <header className="section__head">
        <h2 className="section__title">Bring me an idea worth building</h2>
        <p className="section__sub">
          Drop me a line for collaborations, questions, or just to talk about something cool you’re making. Type{' '}
          <code>mail hello!</code> below and hit Enter, or use the buttons.
        </p>
      </header>
      <div className="terminal">
        <div className="terminal__bar">
          say_hi.exe
        </div>
        <div className="terminal__grid">
          <div className="terminal__screen" ref={screenRef} onClick={() => inputRef.current?.focus()}>
            {lines.map((l, i) =>
              l.kind === 'cmd' ? (
                <p key={i} className="terminal__cmd">
                  <span className="terminal__prompt">{PROMPT}</span> {l.text}
                </p>
              ) : (
                <p key={i} className="terminal__out">
                  {l.text}
                </p>
              )
            )}
            <label className="terminal__input">
              <span className="terminal__prompt">{PROMPT}</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                spellCheck="false"
                autoComplete="off"
                autoCapitalize="off"
                aria-label="Terminal command"
                placeholder="type help"
              />
            </label>
          </div>
          <div className="terminal__actions">
            <button type="button" className="btn btn--lime btn--sm" onClick={() => openMail('')}>
              Email me
            </button>
            <button type="button" className="btn btn--chrome btn--sm" onClick={copyEmail}>
              Copy email
            </button>
            <a className="btn btn--chrome btn--sm" href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
        </div>
      </div>
      <p className="caption">{EMAIL}. Nothing is sent from this page; mail opens in your own app.</p>
    </section>
  );
}
