import BlockGrid from "./components/layout/BlockGrid";
import useBlocks from "./hooks/useBlocks";
import useIsMobile from "./hooks/useIsMobile";

export default function App() {
  const blocksApi = useBlocks();
  const isMobile = useIsMobile();
  return (
    <>
      <BlockGrid blocks={blocksApi.blocks} blocksApi={blocksApi} isMobile={isMobile} />
      {blocksApi.undo && (
        <div className="fixed inset-x-0 bottom-20 z-50 flex justify-center px-3">
          <div className="menu flex items-center gap-4 px-3 py-1.5">
            <span>Bloc supprimé</span>
            <button
              className="font-medium text-violet-600 dark:text-violet-300"
              onClick={blocksApi.undoRemove}
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </>
  );
}
