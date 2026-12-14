import { WorkspaceLayout } from "@renderer/layouts/WorkspaceLayout";
import { useUIStore } from "@renderer/shared/store/uiStore";

export function StreamView() {
  
  return (
    <WorkspaceLayout
      sidebar={<aside>Aside_Block</aside>}
      content={<div>Content+Block</div>}
      
    />
  );
}