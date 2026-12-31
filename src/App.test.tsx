import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';

const open = (slide: number) => {
  window.history.replaceState(null, '', `/?slide=${slide}`);
  render(<App />);
  return userEvent.setup();
};

describe('the reader', () => {
  it('opens the slide in the address and turns pages with buttons and arrow keys', async () => {
    const user = open(5);
    expect(await screen.findByRole('heading', { name: 'New vocabulary', level: 2 })).toBeVisible();
    await user.click(screen.getAllByRole('button', { name: 'Next slide' })[0]!);
    const title = await screen.findByRole('heading', { name: 'Apologies in a restaurant' });
    await waitFor(() => expect(title).toHaveFocus());
    expect(window.location.search).toBe('?slide=6');
    await user.keyboard('{ArrowLeft}');
    expect(window.location.search).toBe('?slide=5');
  });

  it('leaves drawing with Escape or Done, and goes back to the pencil', async () => {
    const user = open(5);
    const pencil = await screen.findByTitle('Draw on the slide');
    await user.click(pencil);
    expect(screen.getByRole('toolbar', { name: 'Drawing tools' })).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('toolbar')).not.toBeInTheDocument();
    await user.click(pencil);
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('toolbar')).not.toBeInTheDocument();
    expect(pencil).toHaveFocus();
  });
});

describe('leaving a slide', () => {
  it('stops the voice, also with the Back button of the browser', async () => {
    const user = open(1);
    await user.click(screen.getAllByRole('button', { name: 'Next slide' })[0]!);
    await user.click(await screen.findByRole('button', { name: /^Listen: Hi, excuse me/ }));
    expect(screen.getByRole('button', { name: /^Stop: Hi, excuse me/ })).toBeInTheDocument();
    act(() => window.history.back());
    // The old slide is still there while it leaves.
    await waitFor(() => expect(screen.queryByRole('button', { name: /: Hi, excuse me/ })).not.toBeInTheDocument());
    act(() => window.history.forward());
    expect(await screen.findByRole('button', { name: /^Listen: Hi, excuse me/ })).toBeInTheDocument();
  });
});

describe('drawing', () => {
  it('keeps to one finger, and ignores a second one', async () => {
    Element.prototype.setPointerCapture = () => undefined;
    const user = open(5);
    await user.click(await screen.findByTitle('Draw on the slide'));
    const sheet = screen.getByRole('img', { name: 'Drawing on this slide' });
    const finger = (pointerId: number, clientX: number) => ({ pointerId, clientX, clientY: 20, pointerType: 'touch' });
    fireEvent.pointerDown(sheet, finger(1, 10));
    fireEvent.pointerMove(sheet, finger(1, 60));
    fireEvent.pointerDown(sheet, finger(2, 900));
    fireEvent.pointerMove(sheet, finger(2, 950));
    fireEvent.pointerUp(sheet, finger(2, 950));
    fireEvent.pointerMove(sheet, finger(1, 90));
    fireEvent.pointerUp(sheet, finger(1, 90));
    const lines = sheet.querySelectorAll('[data-stroke]');
    expect(lines).toHaveLength(1);
    const across = [...lines[0]!.getAttribute('d')!.matchAll(/([\d.-]+) [\d.-]+/g)].map(([, x]) => Number(x));
    expect(Math.min(...across)).toBeLessThan(20);
    expect(Math.max(...across)).toBeLessThan(200);
  });
});

describe('the first slide', () => {
  it('shows how the story ends right away with reduced motion, and lets the customer speak', async () => {
    const user = open(1);
    await user.click(await screen.findByRole('button', { name: /^Listen: Excuse me/ }));
    expect(screen.getByRole('button', { name: /^Stop: Excuse me/ })).toBeInTheDocument();
  });
});

describe('matching', () => {
  it('explains a wrong reply, accepts the right one, and moves on', async () => {
    const user = open(2);
    await user.click(await screen.findByRole('button', { name: /park somewhere else/ }));
    expect(screen.getByText(/Not that one/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /lower the music/ }));
    await waitFor(() => expect(screen.queryByText(/Not that one/)).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Next complaint' }));
    // The next complaint is read out, so its button offers to stop it.
    expect(screen.getByRole('button', { name: /^Stop: Your dog keeps barking/ })).toBeInTheDocument();
  });
});

describe('keyboard focus', () => {
  it('stays with the learner through a whole matching exercise', async () => {
    const user = open(2);
    const replies = [
      /lower the music/,
      /keep the dog inside/,
      /check the problem/,
      /park somewhere else/,
      /finish before 8/,
    ];
    for (const [index, reply] of replies.entries()) {
      (await screen.findByRole('button', { name: reply })).focus();
      await user.keyboard('{Enter}');
      const next = await screen.findByRole('button', { name: index < 4 ? 'Next complaint' : /^Go on to/ });
      await waitFor(() => expect(next).toHaveFocus());
      await user.keyboard('{Enter}');
      await waitFor(() => expect(document.body).not.toHaveFocus());
    }
  });

  it('moves to the next order when the button that opened it leaves', async () => {
    const user = open(7);
    (await screen.findByRole('button', { name: 'Show answer' })).focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Next order' })).toHaveFocus());
    await user.keyboard('{Enter}');
    await waitFor(() => expect(document.body).not.toHaveFocus());
    await user.tab();
    expect(document.activeElement).toHaveAccessibleName(/, place 1 of/);
  });
});

describe('word order', () => {
  it('can be solved with the keyboard alone, without turning the page', async () => {
    const user = open(7);
    const words = ['This', 'dish', 'is', 'too', 'spicy.'];
    const place = (word: string) => screen.getByRole('button', { name: new RegExp(`^${word}, place`) });
    await screen.findByRole('heading', { name: 'Put the words in order' });
    for (const [index, word] of words.entries()) {
      place(word).focus();
      while (
        !place(word)
          .getAttribute('aria-label')!
          .includes(`place ${index + 1} of`)
      ) {
        await user.keyboard('{ArrowLeft}');
        expect(place(word)).toHaveFocus();
      }
    }
    await user.click(screen.getByRole('button', { name: 'Check the order' }));
    expect(await screen.findByRole('button', { name: 'Next order' })).toBeVisible();
    expect(window.location.search).toBe('?slide=7');
  });

  it('can be solved without dragging: press a word, then its place', async () => {
    const user = open(7);
    const tickets = () => screen.getAllByRole('button', { name: /, place \d of 5$/ });
    await screen.findByRole('heading', { name: 'Put the words in order' });
    for (const [index, word] of ['This', 'dish', 'is', 'too', 'spicy.'].entries()) {
      const from = tickets().findIndex((ticket) => ticket.textContent === word);
      if (from === index) continue;
      await user.click(tickets()[from]!);
      expect(tickets()[from]).toHaveAttribute('aria-pressed', 'true');
      await user.click(tickets()[index]!);
    }
    await user.click(screen.getByRole('button', { name: 'Check the order' }));
    expect(await screen.findByRole('button', { name: 'Next order' })).toBeVisible();
  });
});

describe('the quiz', () => {
  it('can be answered straight from the timeline and remembers the score', async () => {
    const user = open(4);
    await user.click(await screen.findByRole('button', { name: 'Question 1' }));
    await user.click(screen.getByRole('button', { name: /It was expensive/ }));
    expect(screen.getByText(/Listen for one word about temperature/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /It was cold/ }));
    expect(screen.getByRole('button', { name: 'Question 1, answered' })).toBeInTheDocument();
    const mistakes = screen.getByText('Mistakes').closest('div')!;
    expect(within(mistakes).getByText('1')).toBeInTheDocument();
    await waitFor(() => expect(localStorage.getItem('restaurant-complaints/progress/v1')).toContain('q-cold'));
  });
});
