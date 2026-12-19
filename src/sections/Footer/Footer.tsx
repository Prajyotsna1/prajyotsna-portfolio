import type { MouseEvent } from 'react';
import { DCLogic, useDC } from '@/lib/dc';
import styles from './Footer.module.css';
import { FooterView } from './FooterView';

/**
 * Your contact details: the email is copied by the "Let's talk" button and used by the email
 * icon. LinkedIn is still a placeholder.
 */
const CONTACT = {
  email: 'prajyotsna01@gmail.com',
  linkedin: '#',
  github: 'https://github.com/Prajyotsna1',
};

interface State {
  now: number;
  copied: boolean;
}

class FooterLogic extends DCLogic<State> {
  state: State = { now: 0, copied: false };
  private tk?: number;
  private copiedTimer?: number;

  componentDidMount() {
    this.tk = window.setInterval(() => this.setState({ now: Date.now() }), 30000);
  }

  componentWillUnmount() {
    window.clearInterval(this.tk);
    window.clearTimeout(this.copiedTimer);
  }

  copy() {
    navigator.clipboard?.writeText(CONTACT.email).catch(() => {});
    this.setState({ copied: true });
    window.clearTimeout(this.copiedTimer);
    this.copiedTimer = window.setTimeout(() => this.setState({ copied: false }), 3000);
  }

  /** Click on a character: it hops and shows its speech bubble for a moment. */
  poke(e: MouseEvent) {
    const ch = (e.target as Element).closest(`.${styles.ch}`);
    if (!ch) return;
    ch.classList.remove(styles.poked);
    // Re-adding the class on the next frame restarts the hop if it is clicked again.
    requestAnimationFrame(() => {
      ch.classList.add(styles.poked);
      window.setTimeout(() => ch.classList.remove(styles.poked), 1800);
    });
  }

  renderVals() {
    const s = this.state;
    return {
      ist: new Date((s.now || Date.now()) + 330 * 60000).toISOString().slice(11, 16),
      copy: () => this.copy(),
      copyTxt: s.copied ? `Copied! ${CONTACT.email}` : "Let's talk",
      emailHref: `mailto:${CONTACT.email}`,
      linkedin: CONTACT.linkedin,
      github: CONTACT.github,
      poke: (e: MouseEvent) => this.poke(e),
    };
  }
}

export function Footer() {
  const v = useDC(() => new FooterLogic());
  return <FooterView v={v} />;
}
