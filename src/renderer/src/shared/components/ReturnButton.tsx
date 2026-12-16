interface ReturnBtnProps{
  handleBack: ()=>void;
  ownText?: string
}
export const ReturnButton = ({handleBack, ownText}:ReturnBtnProps) => {
  return (
    <button className='btn btn-back' onClick={handleBack}>
        {ownText?.trim()?`← ${ownText}`:'← Wróć'}
    </button>
  )
}
