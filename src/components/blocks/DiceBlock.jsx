import { useEffect, useRef, useState } from "react";
import { Dices } from "lucide-react";
import defineBlock from "./defineBlock";
import DiceFace from "./dice/DiceFace";
import Modal from "../layout/Modal";

const DEFAULT_DICE_DURATION = 1.5;

export const DICE_PRESETS = [
  { name: "D4", min: 1, max: 4 },
  { name: "D6", min: 1, max: 6 },
  { name: "D8", min: 1, max: 8 },
  { name: "D10", min: 1, max: 10 },
  { name: "D12", min: 1, max: 12 },
  { name: "D20", min: 1, max: 20 },
  { name: "D100", min: 1, max: 100 },
];

const inputClasses =
  "w-full min-w-0 rounded-lg bg-slate-100 px-2 py-1 text-slate-800 outline-none dark:bg-slate-800 dark:text-slate-100";

/**
 * Creates a die instance from a preset.
 * @param {Object} preset
 * @returns {Object}
 */
export const createDiceInstance = (preset) => {
  return {
    id: Math.random().toString(36).slice(2, 9),
    ...preset,
    result: null,
    displayedValue: "?",
    rolling: false,
  };
};

/**
 * Removes temporary display fields before persisting a dice set.
 * @param {Array} diceSet
 * @returns {Array}
 */
const serializeDiceSet = (diceSet) => {
  return diceSet.map(({ id, name, min, max, result }) => {
    return { id, name, min, max, result };
  });
};

/**
 * Generates a random value within a die's inclusive bounds.
 * @param {Object} dice
 * @returns {number}
 */
const generateRandomValue = (dice) => {
  return Math.floor(Math.random() * (dice.max - dice.min + 1)) + dice.min;
};

/**
 * Renders one die card.
 * @param {Object} dice
 * @param {Object} onRoll
 * @param {boolean} globalRolling
 * @returns {Object}
 */
function renderDiceCard(dice, onRoll, onRemove, globalRolling) {
  return (
    <button
      key={dice.id}
      type="button"
      aria-label={`Relancer ${dice.name}`}
      title={`Relancer ${dice.name}`}
      aria-busy={dice.rolling}
      disabled={globalRolling}
      onClick={() => {
        onRoll(dice.id);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        onRemove(dice.id);
      }}
      className="flex min-w-0 flex-col items-center justify-center gap-0.5 px-1"
    >
      <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{dice.name}</span>
      <DiceFace
        name={dice.name}
        value={dice.displayedValue ?? dice.result ?? "?"}
        rolling={dice.rolling}
        className="w-[min(13cqh,13cqw)] md:w-[min(15cqh,15cqw)]"
      />
    </button>
  );
}

export default function DiceBlock({ state, setState }) {
  const [diceSet, setDiceSet] = useState(() => {
    const persistedDiceSet = Array.isArray(state.dice) ? state.dice : [];
    return persistedDiceSet.map((dice) => ({
      ...dice,
      displayedValue: dice.result ?? "?",
      rolling: false,
    }));
  });

  const diceTotal = diceSet.reduce((total, dice) => {
    return total + (dice.result ?? 0);
  }, 0);

  // Keeps timer callbacks on the latest dice set instead of a stale render snapshot.
  const currentDiceSetRef = useRef(diceSet);
  // Tracks each die's individual roll timers so they can be restarted or cleared.
  const rollTimersRef = useRef(new Map());
  // Tracks the global roll timers to prevent individual rolls during the batch.
  const globalRollTimersRef = useRef(null);
  const [globalRolling, setGlobalRolling] = useState(false);

  // Custom die
  const [isCustomDieModalOpen, setIsCustomDieModalOpen] = useState(false);
  const [customDieName, setCustomDieName] = useState("");
  const [customDieMin, setCustomDieMin] = useState("1");
  const [customDieMax, setCustomDieMax] = useState("6");

  /**
   * Persists the given dice set without temporary display fields.
   * @param {Array} diceSetToPersist
   * @returns {void}
   */
  const persistDiceSet = (diceSetToPersist) => {
    setState({ dice: serializeDiceSet(diceSetToPersist) });
  };

  const updateDiceSet = (update) => {
    const nextDiceSet = typeof update === "function" ? update(currentDiceSetRef.current) : update;
    currentDiceSetRef.current = nextDiceSet;
    setDiceSet(nextDiceSet);
    return nextDiceSet;
  };

  const addDice = (preset) => {
    const newDice = createDiceInstance(preset);
    const newDiceSet = [...currentDiceSetRef.current, newDice];

    updateDiceSet(newDiceSet);
    persistDiceSet(newDiceSet);
    rollDice(newDice.id);
  };

  /**
   * Adds a custom die from the modal form.
   * @param {Object} submitEvent
   * @returns {void}
   */
  const addCustomDie = (submitEvent) => {
    submitEvent.preventDefault();
    let name = customDieName.trim();
    if (!name) {
      name = "Dé personnalisé";
    }

    addDice({
      name,
      min: Number(customDieMin),
      max: Number(customDieMax),
    });
    setCustomDieName("");
    setIsCustomDieModalOpen(false);
  };

  const removeDice = (diceId) => {
    const activeTimers = rollTimersRef.current.get(diceId);
    if (activeTimers) {
      clearInterval(activeTimers.intervalId);
      clearTimeout(activeTimers.timeoutId);
      rollTimersRef.current.delete(diceId);
    }

    const newDiceSet = currentDiceSetRef.current.filter((dice) => dice.id !== diceId);

    updateDiceSet(newDiceSet);
    persistDiceSet(newDiceSet);
  };

  const rollDice = (diceId) => {
    const dice = currentDiceSetRef.current.find((currentDice) => {
      return currentDice.id === diceId;
    });
    if (!dice || globalRollTimersRef.current) return;

    const activeTimers = rollTimersRef.current.get(diceId);
    if (activeTimers) {
      clearInterval(activeTimers.intervalId);
      clearTimeout(activeTimers.timeoutId);
      rollTimersRef.current.delete(diceId);
    }

    const durationSeconds = Math.min(30, Math.max(0.5, parseFloat(state.duration) || 2));

    updateDiceSet((currentDiceSet) => {
      return currentDiceSet.map((currentDice) => {
        return currentDice.id === diceId
          ? {
              ...currentDice,
              displayedValue: generateRandomValue(dice),
              rolling: true,
            }
          : currentDice;
      });
    });

    const intervalId = setInterval(() => {
      const displayedValue = generateRandomValue(dice);
      updateDiceSet((currentDiceSet) => {
        return currentDiceSet.map((currentDice) => {
          return currentDice.id === diceId ? { ...currentDice, displayedValue } : currentDice;
        });
      });
    }, 60);

    const timeoutId = setTimeout(() => {
      clearInterval(intervalId);
      rollTimersRef.current.delete(diceId);
      const result = generateRandomValue(dice);
      const nextDiceSet = updateDiceSet((currentDiceSet) => {
        return currentDiceSet.map((currentDice) => {
          return currentDice.id === diceId
            ? { ...currentDice, result, displayedValue: result, rolling: false }
            : currentDice;
        });
      });

      persistDiceSet(nextDiceSet);
    }, durationSeconds * 1000);

    rollTimersRef.current.set(diceId, { intervalId, timeoutId });
  };

  const rollAllDice = () => {
    if (!currentDiceSetRef.current.length) return;

    if (globalRollTimersRef.current) {
      clearInterval(globalRollTimersRef.current.intervalId);
      clearTimeout(globalRollTimersRef.current.timeoutId);
    }

    rollTimersRef.current.forEach(({ intervalId, timeoutId }) => {
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    });
    rollTimersRef.current.clear();

    const batchDice = currentDiceSetRef.current.map((dice) => {
      return { id: dice.id, min: dice.min, max: dice.max };
    });

    const batchDiceById = new Map(
      batchDice.map((dice) => {
        return [dice.id, dice];
      }),
    );
    const durationSeconds = Math.min(30, Math.max(0.5, parseFloat(state.duration) || 2));

    setGlobalRolling(true);

    updateDiceSet((currentDiceSet) => {
      return currentDiceSet.map((dice) => {
        const batchDice = batchDiceById.get(dice.id);
        if (!batchDice) return dice;
        return {
          ...dice,
          displayedValue: generateRandomValue(batchDice),
          rolling: true,
        };
      });
    });

    const intervalId = setInterval(() => {
      updateDiceSet((currentDiceSet) => {
        return currentDiceSet.map((dice) => {
          const batchDie = batchDiceById.get(dice.id);
          if (!batchDie) return dice;
          return { ...dice, displayedValue: generateRandomValue(batchDie) };
        });
      });
    }, 60);

    const timeoutId = setTimeout(() => {
      clearInterval(intervalId);
      globalRollTimersRef.current = null;

      const resultsById = new Map(
        batchDice.map((dice) => {
          return [dice.id, generateRandomValue(dice)];
        }),
      );

      const nextDiceSet = updateDiceSet((currentDiceSet) => {
        return currentDiceSet.map((dice) => {
          if (!resultsById.has(dice.id)) return dice;
          const result = resultsById.get(dice.id);
          return { ...dice, result, displayedValue: result, rolling: false };
        });
      });
      setGlobalRolling(false);
      persistDiceSet(nextDiceSet);
    }, durationSeconds * 1000);

    globalRollTimersRef.current = { intervalId, timeoutId };
  };

  const resetDiceSet = () => {
    updateDiceSet([]);
  };

  useEffect(() => {
    return () => {
      if (globalRollTimersRef.current) {
        clearInterval(globalRollTimersRef.current.intervalId);
        clearTimeout(globalRollTimersRef.current.timeoutId);
      }

      rollTimersRef.current.forEach(({ intervalId, timeoutId }) => {
        clearInterval(intervalId);
        clearTimeout(timeoutId);
      });

      rollTimersRef.current.clear();
    };
  }, []);

  return (
    <div className="@container-size h-full">
      <div className="flex h-full flex-col gap-[2cqmin] p-[4cqmin]">
        <div className="relative flex min-h-0 flex-1 w-full md:w-4/5 self-center">
          <div className="flex h-full w-full flex-wrap justify-center gap-x-2 overflow-y-scroll">
            {diceSet.map((dice) => {
              return renderDiceCard(dice, rollDice, removeDice, globalRolling);
            })}
          </div>
          {diceSet.length > 0 && (
            <div className="pointer-events-none absolute bottom-2 right-2 z-10 rounded-md bg-white/70 px-3 py-1.5 text-[max(12px,5cqh)] font-semibold tabular-nums shadow-md">
              Total : {diceTotal}
            </div>
          )}
        </div>
        <div className="flex flex-wrap w-full justify-center gap-2">
          {DICE_PRESETS.map((preset) => {
            return (
              <button
                key={preset.name}
                type="button"
                className="btn btn-ghost p-[1cqw]"
                aria-label={`Ajouter un ${preset.name}`}
                onClick={() => {
                  addDice(preset);
                }}
              >
                <DiceFace name={preset.name} value={preset.name} className="w-[min(10cqh,10cqw)]" />
              </button>
            );
          })}
          <button
            key="D?"
            type="button"
            className="btn btn-ghost p-[1cqw]"
            aria-label="Ajouter un dé personnalisé"
            onClick={() => {
              setIsCustomDieModalOpen(true);
            }}
          >
            <DiceFace name="D?" value="?" className="w-[min(10cqh,10cqw)]" />
          </button>
        </div>
        <div className="flex gap-3">
          <button
            className="btn btn-primary flex flex-1 items-center justify-center gap-2"
            disabled={!diceSet.length}
            onClick={rollAllDice}
          >
            <Dices size={18} />
            Lancer les dés
          </button>
          <button
            className="btn btn-neutral flex w-1/4 items-center justify-center gap-2"
            onClick={resetDiceSet}
          >
            Reset
          </button>
          <div className="flex gap-[2cqmin] text-[max(11px,4cqmin)] w-1/4">
            <label className="flex flex-1 flex-col gap-1 text-slate-500">
              Durée (s)
              <input
                className={inputClasses}
                type="number"
                min="0.5"
                step="0.5"
                value={state.duration ?? DEFAULT_DICE_DURATION}
                onChange={(changeEvent) => setState({ duration: changeEvent.target.value })}
              />
            </label>
          </div>
        </div>
      </div>
      <Modal
        open={isCustomDieModalOpen}
        title="Dé personnalisé"
        onClose={() => {
          setIsCustomDieModalOpen(false);
        }}
      >
        <form className="flex flex-col gap-3" onSubmit={addCustomDie}>
          <label className="flex flex-col gap-1 text-sm text-slate-500">
            Nom
            <input
              className={inputClasses}
              name="name"
              type="text"
              placeholder="Dé personnalisé"
              value={customDieName}
              onChange={(changeEvent) => {
                setCustomDieName(changeEvent.target.value);
              }}
            />
          </label>
          <div className="flex gap-3">
            <label className="flex flex-1 flex-col gap-1 text-sm text-slate-500">
              Minimum
              <input
                className={inputClasses}
                name="min"
                type="number"
                step="1"
                required
                value={customDieMin}
                onChange={(changeEvent) => {
                  setCustomDieMin(changeEvent.target.value);
                }}
              />
            </label>
            <label className="flex flex-1 flex-col gap-1 text-sm text-slate-500">
              Maximum
              <input
                className={inputClasses}
                name="max"
                type="number"
                min={Number(customDieMin) + 1}
                step="1"
                required
                value={customDieMax}
                onChange={(changeEvent) => {
                  setCustomDieMax(changeEvent.target.value);
                }}
              />
            </label>
          </div>
          <button type="submit" className="btn btn-primary">
            Ajouter le dé
          </button>
        </form>
      </Modal>
    </div>
  );
}

export const diceDefinition = defineBlock({
  type: "dice",
  label: "Dé",
  icon: Dices,
  component: DiceBlock,
  sizes: ["1x1", "2x2"],
  defaultSize: "1x1",
});
