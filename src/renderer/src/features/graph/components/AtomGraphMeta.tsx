import { ReturnButton } from '@renderer/shared/components/ReturnButton'
import { useUIActions } from '@renderer/shared/store/uiStore'

export const AtomGraphMeta = () => {
  const {setSidePanel,setLayout}=useUIActions();
  const handleBack = ()=>{
    setSidePanel('meta');
    setLayout('mainGarden');
  }
  return (
    <div>
      <ReturnButton handleBack={handleBack}/>
      AtomGraphMeta
    </div>
  )
}
