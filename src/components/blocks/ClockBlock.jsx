import { useEffect, useState } from "react";
import { Clock, RotateCcw } from "lucide-react";
import defineBlock from "./defineBlock";

export default function ClockBlock({ state, setState }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const history = Array.isArray(state.history) ? state.history : [];

  useEffect(() => {
    const clockInterval = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(clockInterval);
  }, []);

  const saveDate = () => setState({ history: [new Date().toISOString(), ...history] });

  return (
    <div className="@container-size h-full">
      <div className="flex h-full min-w-0">
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-[2cqmin]">
          <div className="text-[min(20cqw,32cqh)] font-semibold leading-none tabular-nums">
            {currentDate.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
          </div>
          <div className="text-[min(8cqw,10cqh)] tabular-nums text-violet-500 dark:text-violet-300">
            {String(currentDate.getSeconds()).padStart(2, "0")}
          </div>
          <div className="text-center text-[min(4.5cqw,6cqh)] text-slate-400">
            {currentDate.toLocaleDateString("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </div>
        </div>
        <aside className="flex w-1/2 md:w-1/3 min-w-0 flex-col border-l border-slate-200 p-[2cqmin] dark:border-slate-800">
          <div className="flex shrink-0 items-center gap-1 flex-wrap">
            <button
              className="btn btn-primary flex-1 rounded-lg text-[max(10px,3cqw)]"
              onClick={saveDate}
            >
              Enregistrer
            </button>
            <button
              className="icon-button shrink-0 h-full"
              aria-label="Réinitialiser l’historique"
              title="Réinitialiser l’historique"
              onClick={() => setState({ history: [] })}
              disabled={history.length === 0}
            >
              <RotateCcw size={14} />
            </button>
          </div>
          <ol className="mt-2 min-h-0 flex-1 space-y-1 md:space-y-2 overflow-y-auto">
            {history.length === 0 ? (
              <li className="text-center text-[max(9px,2.8cqw)] text-slate-400">Aucune date</li>
            ) : (
              history.map((timestamp) => {
                const historyDate = new Date(timestamp);
                return (
                  <li
                    key={timestamp}
                    className="rounded-md bg-slate-100 px-1.5 py-1.5 dark:bg-slate-800"
                    title={historyDate.toLocaleString("fr-FR")}
                  >
                    <div className="flex items-baseline justify-center gap-1 tabular-nums leading-none">
                      <span className="text-[max(10px,4cqw)] 2xl:text-[max(10px,2.8cqw)] font-semibold">
                        {historyDate.toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        :
                        <span className="text-violet-500 dark:text-violet-300">
                          {String(historyDate.getSeconds()).padStart(2, "0")}
                        </span>
                      </span>
                    </div>
                    <div className="mt-1 truncate text-center text-[max(8px,2.2cqw)] 2xl:text-[max(8px,1.8cqw)] text-slate-400">
                      {historyDate.toLocaleDateString("fr-FR", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </div>
                  </li>
                );
              })
            )}
          </ol>
        </aside>
      </div>
    </div>
  );
}

export const clockDefinition = defineBlock({
  type: "clock",
  label: "Horloge",
  icon: Clock,
  component: ClockBlock,
  sizes: ["1x1", "2x2"],
  defaultSize: "1x1",
});
