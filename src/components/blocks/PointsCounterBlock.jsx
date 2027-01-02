import { useEffect, useRef, useState } from "react";
import { CircleStar, GripVertical, Plus, X } from "lucide-react";
import clsx from "clsx";
import Modal from "../layout/Modal";
import defineBlock from "./defineBlock";

const POINT_STEPS = [1, 2, 5, 10, 25, 50, 100, 500];
const PLAYER_COLORS = {
  rose: "bg-rose-200 dark:bg-rose-950/50",
  pink: "bg-pink-200 dark:bg-pink-950/50",
  fuchsia: "bg-fuchsia-200 dark:bg-fuchsia-950/50",
  purple: "bg-purple-200 dark:bg-purple-950/50",
  violet: "bg-violet-200 dark:bg-violet-950/50",
  indigo: "bg-indigo-200 dark:bg-indigo-950/50",
  blue: "bg-blue-200 dark:bg-blue-950/50",
  sky: "bg-sky-200 dark:bg-sky-950/50",
  cyan: "bg-cyan-200 dark:bg-cyan-950/50",
  teal: "bg-teal-200 dark:bg-teal-950/50",
  emerald: "bg-emerald-200 dark:bg-emerald-950/50",
  green: "bg-green-200 dark:bg-green-950/50",
  lime: "bg-lime-200 dark:bg-lime-950/50",
  yellow: "bg-yellow-200 dark:bg-yellow-950/50",
  amber: "bg-amber-200 dark:bg-amber-950/50",
  orange: "bg-orange-200 dark:bg-orange-950/50",
  red: "bg-red-200 dark:bg-red-950/50",
  slate: "bg-slate-200 dark:bg-slate-800",
};
const inputClasses =
  "w-full min-w-0 rounded-lg bg-slate-100 px-2 py-1 text-slate-800 outline-none dark:bg-slate-800 dark:text-slate-100";

/**
 * Gets the next unused player color, reusing colors after the palette is exhausted.
 * @param {Array} players
 * @returns {string}
 */
const getNextPlayerColor = (players) => {
  const colorIds = Object.keys(PLAYER_COLORS);
  const usedColors = new Set(
    players.map((player) => {
      return player.color;
    }),
  );
  const nextColor = colorIds.find((colorId) => {
    return !usedColors.has(colorId);
  });

  return nextColor ?? colorIds[players.length % colorIds.length];
};

export default function PointsCounterBlock({ state, setState }) {
  const players = Array.isArray(state.players) ? state.players : [];
  const layoutRef = useRef(null);
  const [isHorizontal, setIsHorizontal] = useState(false);
  const [isAddPlayerModalOpen, setIsAddPlayerModalOpen] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [editingPlayerId, setEditingPlayerId] = useState(null);
  const [pointSign, setPointSign] = useState(1);
  const [customPoints, setCustomPoints] = useState("");

  const editingPlayer = players.find((player) => {
    return player.id === editingPlayerId;
  });

  useEffect(() => {
    const element = layoutRef.current;
    if (!element) return;

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setIsHorizontal(width > height);
    });

    resizeObserver.observe(element);
    return () => resizeObserver.disconnect();
  }, []);

  const updatePlayer = (playerId, patch) => {
    setState({
      players: players.map((player) => {
        return player.id === playerId ? { ...player, ...patch } : player;
      }),
    });
  };

  const addPlayer = (submitEvent) => {
    submitEvent.preventDefault();
    let name = newPlayerName.trim();
    if (!name) {
      name = `Joueur ${players.length + 1}`;
    }

    setState({
      players: [
        ...players,
        {
          id: Math.random().toString(36).slice(2, 9),
          name,
          points: 0,
          color: getNextPlayerColor(players),
        },
      ],
    });
    setNewPlayerName("");
    setIsAddPlayerModalOpen(false);
  };

  const removePlayer = (playerId) => {
    setState({
      players: players.filter((player) => {
        return player.id !== playerId;
      }),
    });
  };

  const openPlayerModal = (playerId) => {
    setEditingPlayerId(playerId);
    setPointSign(1);
    setCustomPoints("");
  };

  const changePlayerPoints = (amount) => {
    if (!editingPlayer) return;
    updatePlayer(editingPlayer.id, { points: editingPlayer.points + amount });
  };

  const applyCustomPoints = (submitEvent) => {
    submitEvent.preventDefault();
    if (customPoints !== "") {
      changePlayerPoints(pointSign * Number(customPoints));
    }
    setCustomPoints("");
    setEditingPlayerId(null);
  };

  const gridItemCount = players.length + 1;
  let gridColumns;
  let gridRows;

  if (isHorizontal) {
    // Horizontal: 4 columns max, rows depending on item count
    gridColumns = Math.min(4, gridItemCount);
    gridRows = Math.ceil(gridItemCount / gridColumns);
  } else {
    // Vertical: 2 columns max, rows depending on item count
    gridColumns = gridItemCount <= 4 ? 1 : 2;
    gridRows = gridItemCount <= 4 ? gridItemCount : Math.ceil(gridItemCount / 2);
  }

  const gridStyle = {
    gridTemplateColumns: `repeat(${gridColumns}, minmax(0, 1fr))`,
    gridTemplateRows: `repeat(${gridRows}, minmax(6rem, 1fr))`,
  };

  const renderPlayer = (player) => {
    return (
      <article
        key={player.id}
        className={clsx(
          "card relative isolate min-h-0 min-w-0 overflow-hidden",
          PLAYER_COLORS[player.color],
        )}
      >
        <span
          className="pointer-events-none absolute left-1 top-1 z-10 grid h-7 w-7 place-items-center text-slate-400"
          aria-hidden="true"
        >
          <GripVertical size={16} />
        </span>
        <button
          type="button"
          className="absolute inset-0 z-0 flex flex-col items-center gap-1 px-2 pb-2 pt-8 text-center transition hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label={`Modifier ${player.name}, ${player.points} points`}
          onClick={() => {
            openPlayerModal(player.id);
          }}
        >
          <span className="line-clamp-2 w-full min-w-0 wrap-break-word text-sm font-semibold leading-tight">
            {player.name}
          </span>
          <span className="flex min-h-0 flex-1 items-center text-[clamp(16px,8cqh,36px)] font-semibold tabular-nums">
            {player.points}
          </span>
        </button>
        <button
          type="button"
          className="icon-button absolute right-1 top-1 z-10"
          aria-label={`Supprimer ${player.name}`}
          title={`Supprimer ${player.name}`}
          onClick={() => {
            removePlayer(player.id);
          }}
        >
          <X size={16} />
        </button>
      </article>
    );
  };

  return (
    <div
      ref={layoutRef}
      className="@container-size flex h-full min-h-0 flex-col gap-[2cqmin] p-[2cqmin]"
    >
      <div
        className="grid min-h-0 flex-1 grid-flow-row gap-2 overflow-x-hidden overflow-y-auto"
        style={gridStyle}
      >
        {players.map(renderPlayer)}
        <button
          type="button"
          className="card flex min-h-0 min-w-0 items-center justify-center transition hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Ajouter un joueur"
          title="Ajouter un joueur"
          onClick={() => setIsAddPlayerModalOpen(true)}
        >
          <Plus size={28} />
        </button>
      </div>
      <Modal
        open={isAddPlayerModalOpen}
        title="Ajouter un joueur"
        onClose={() => setIsAddPlayerModalOpen(false)}
      >
        <form className="flex flex-col gap-3" onSubmit={addPlayer}>
          <label className="flex flex-col gap-1 text-sm text-slate-500">
            Nom du joueur
            <input
              className={inputClasses}
              name="name"
              type="text"
              value={newPlayerName}
              placeholder={`Joueur ${players.length + 1}`}
              onChange={(changeEvent) => {
                changeEvent.currentTarget.setCustomValidity("");
                setNewPlayerName(changeEvent.target.value);
              }}
            />
          </label>
          <button type="submit" className="btn btn-primary">
            Ajouter
          </button>
        </form>
      </Modal>
      <Modal
        open={Boolean(editingPlayer)}
        title={editingPlayer?.name ?? ""}
        onClose={() => setEditingPlayerId(null)}
      >
        {editingPlayer && (
          <div>
            <section className="flex flex-col gap-3">
              <div className="text-center text-3xl font-bold tabular-nums">
                {editingPlayer.points}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={clsx(
                    "btn flex-1",
                    pointSign === 1 ? "btn-outline-success" : "btn-outline-neutral",
                  )}
                  aria-pressed={pointSign === 1}
                  onClick={() => setPointSign(1)}
                >
                  + Ajouter
                </button>
                <button
                  type="button"
                  className={clsx(
                    "btn flex-1",
                    pointSign === -1 ? "btn-outline-danger" : "btn-outline-neutral",
                  )}
                  aria-pressed={pointSign === -1}
                  onClick={() => setPointSign(-1)}
                >
                  − Retirer
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {POINT_STEPS.map((step) => {
                  return (
                    <button
                      key={step}
                      type="button"
                      className={clsx("btn", pointSign > 0 ? "btn-success" : "btn-danger")}
                      onClick={() => changePlayerPoints(pointSign * step)}
                    >
                      {pointSign > 0 ? "+" : "−"}
                      {step}
                    </button>
                  );
                })}
              </div>
              <form className="flex gap-2" onSubmit={applyCustomPoints}>
                <input
                  className={inputClasses}
                  aria-label="Autre montant"
                  placeholder="Autre montant"
                  type="number"
                  min="1"
                  step="1"
                  value={customPoints}
                  onChange={(changeEvent) => setCustomPoints(changeEvent.target.value)}
                />
                <button type="submit" className="btn btn-primary shrink-0">
                  Appliquer
                </button>
              </form>
            </section>
          </div>
        )}
      </Modal>
    </div>
  );
}

export const pointsCounterDefinition = defineBlock({
  type: "pointsCounter",
  label: "Compteur de points",
  icon: CircleStar,
  component: PointsCounterBlock,
  sizes: ["1x1", "2x1", "1x2"],
  defaultSize: "1x1",
});
