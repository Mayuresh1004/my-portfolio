export function Skeleton(){
  return <div role="status" aria-label="Loading Trainerbook" className="tb-cards">
    {[1,2].map(i=><div key={i} className="tb-skeleton" aria-hidden="true"><i/><i/><i/></div>)}
  </div>;
}
