import { useState } from "react";
import { type MapView, SiteMap, type SiteMapProps } from "@rensaar/ui";

/** A map that keeps its own selection and view, as an app would. */
export const Example = ({
  selectedIds: start,
  view: shown,
  ...props
}: SiteMapProps) => {
  const [selectedIds, setSelectedIds] = useState<readonly string[]>(start);
  const [view, setView] = useState<MapView>(shown ?? "use");
  return (
    <SiteMap
      onViewChange={setView}
      {...props}
      view={view}
      selectedIds={selectedIds}
      onSelectedIdsChange={setSelectedIds}
    />
  );
};
