import { render, screen } from '@testing-library/react';
import { CardFan, CardImage, cardPictureName } from './CardImage';
import { MeldIcon } from './MeldIcon';

describe('CardImage', () => {
  it('renders an accessible card', () => {
    render(<CardImage card={{ suit: 'herz', rank: 'K' }} />);
    expect(screen.getByRole('img', { name: 'Herz König' })).toBeInTheDocument();
  });

  it('renders a fan of cards', () => {
    render(<CardFan cards={[{ suit: 'pik', rank: '7' }, { suit: 'pik', rank: '8' }]} />);
    expect(screen.getAllByRole('img')).toHaveLength(2);
  });

  it('renders meld images', () => {
    render(<MeldIcon type="vierBuur" />);
    expect(screen.getAllByRole('img').map((i) => i.getAttribute('aria-label'))).toEqual([
      'Kreuz Bauer',
      'Pik Bauer',
      'Herz Bauer',
      'Karo Bauer',
    ]);
  });

  it('maps Skat cards to the French deck pictures', () => {
    expect(cardPictureName({ suit: 'herz', rank: 'D' })).toBe('Hq');
    expect(cardPictureName({ suit: 'kreuz', rank: 'B' })).toBe('Cj');
    expect(cardPictureName({ suit: 'pik', rank: 'A' })).toBe('Sa');
    expect(cardPictureName({ suit: 'karo', rank: '10' })).toBe('D10');
  });

  it('shows the real card picture once loaded', async () => {
    const { container } = render(<CardImage card={{ suit: 'pik', rank: 'K' }} />);
    await screen.findByRole('img', { name: 'Pik König' });
    await vi.waitFor(() => expect(container.querySelector('svg')).not.toBeNull());
    expect(container.querySelector('svg')).toHaveAttribute('aria-label', 'Pik König');
  });

  it('shows the Skat letters B and D instead of J and Q on Bauer and Dame', async () => {
    const { container } = render(<CardImage card={{ suit: 'herz', rank: 'D' }} />);
    await vi.waitFor(() => expect(container.querySelectorAll('svg').length).toBeGreaterThan(1));
    const outer = container.querySelector('svg')!;
    expect(outer).toHaveAttribute('aria-label', 'Herz Dame');
    // the redrawn corner letter at both corners, in the suit colour
    const letters = outer.querySelectorAll(':scope > svg[viewBox="-500 -500 1000 1000"] path, :scope > g svg path');
    expect(letters).toHaveLength(2);
    letters.forEach((l) => expect(l).toHaveAttribute('stroke', 'red'));
  });
});
