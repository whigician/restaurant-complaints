import { RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { Component, useState, type ReactNode } from 'react';
import { PassPlate } from '../art/Kitchen.tsx';
import { thud } from '../lib/sounds.ts';
import { useEntrance } from '../motion/Entrance.tsx';
import { settle } from '../motion/springs.ts';
import { Button } from '../ui/Button.tsx';
import { Notice } from '../ui/Notice.tsx';
import { Title } from '../ui/Title.tsx';
import css from './SlideBoundary.module.css';

/**
 * Slides are downloaded one by one, and a download can fail. Without this, React would take the
 * whole reader off the page. With it only the slide is missing: the bar and the slide list still work.
 */
export class SlideBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? <MissingSlide /> : this.props.children;
  }
}

/** Is the site there? Reloading without a connection would swap this slide for the browser's own error page. */
const siteAnswers = () =>
  fetch(window.location.href, { method: 'HEAD', cache: 'no-store' }).then(
    (response) => response.ok,
    () => false,
  );

/** An empty plate. The slide did not come out of the kitchen. */
function MissingSlide() {
  const at = useEntrance();
  const [state, setState] = useState<'idle' | 'trying' | 'offline'>('idle');
  const [tries, setTries] = useState(0);

  // A reload also helps when a new version of the site has replaced the files this page asks for.
  // The slide is in the address and the work is saved, so the learner comes back to the same place.
  const retry = async () => {
    setState('trying');
    if (await siteAnswers()) {
      window.location.reload();
      return;
    }
    setState('offline');
    setTries((count) => count + 1);
    thud();
  };

  return (
    <div className={css.missing}>
      <motion.div
        className={css.plate}
        initial={{ y: -160, rotate: -8, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        transition={{ ...settle, delay: at(0), opacity: { duration: 0.1, delay: at(0) } }}
      >
        <div key={tries} className={tries > 0 ? css.shake : undefined}>
          <PassPlate filled={false} fresh={false} />
        </div>
      </motion.div>
      <Title>This slide did not arrive</Title>
      <p role="alert">
        Check your internet connection and try again. Your work is saved, and you can still open the other slides.
      </p>
      <Button
        look="primary"
        size="l"
        icon={<RotateCcw aria-hidden="true" />}
        disabled={state === 'trying'}
        onClick={() => void retry()}
      >
        {state === 'trying' ? 'Trying' : 'Try again'}
      </Button>
      <Notice key={tries} kind={state === 'offline' ? 'bad' : null}>
        There is still no connection. Wait a moment, then try again.
      </Notice>
    </div>
  );
}
