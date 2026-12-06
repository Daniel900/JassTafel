import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type GameState, createGame, gameReducer } from '../domain/game';
import { MenuDialog } from './MenuDialog';

const setup = (state: GameState) => {
  const props = {
    onToggleRotate: vi.fn(),
    onUndo: vi.fn(),
    onRedo: vi.fn(),
    onNewGame: vi.fn(),
    onShowRules: vi.fn(),
    onClose: vi.fn(),
  };
  render(<MenuDialog state={state} rotateTop {...props} />);
  return { props, user: userEvent.setup() };
};

describe('MenuDialog', () => {
  it('shows the history and offers new game, rotation and rules', async () => {
    const state = gameReducer(createGame(), { type: 'confirmRound', team: 0, points: 100 });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { props, user } = setup(state);
    expect(screen.getByRole('cell', { name: '100' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '57' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Neuer Jass-Abend' }));
    await user.click(screen.getByRole('checkbox'));
    expect(props.onNewGame).toHaveBeenCalled();
    expect(props.onToggleRotate).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Regeln & Anleitung' }));
    expect(props.onShowRules).toHaveBeenCalled();
  });

  it('undo closes the menu right away (no accidental double undo)', async () => {
    const state = gameReducer(createGame(), { type: 'confirmRound', team: 0, points: 100 });
    const { props, user } = setup(state);
    await user.click(screen.getByRole('button', { name: 'Letzte Runde rückgängig' }));
    expect(props.onUndo).toHaveBeenCalledTimes(1);
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('offers to restore the undone round and closes the menu', async () => {
    let state = gameReducer(createGame(), { type: 'confirmRound', team: 0, points: 100 });
    state = gameReducer(state, { type: 'confirmRound', team: 0, points: 90 });
    state = gameReducer(state, { type: 'undoRound' });
    const { props, user } = setup(state);
    await user.click(screen.getByRole('button', { name: 'Runde 2 wiederherstellen' }));
    expect(props.onRedo).toHaveBeenCalledTimes(1);
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('disables undo without history and redo without undone rounds', () => {
    setup(createGame());
    expect(screen.getByRole('button', { name: 'Letzte Runde rückgängig' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Runde wiederherstellen' })).toBeDisabled();
  });
});
