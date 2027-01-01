import React from 'react';
import { Check, GraduationCap } from 'lucide-react';
import { useFleet } from '../../contexts/FleetContext';

export function JourneyTimeline({ compact = false }) {
  const { stops, selectedStudent, completedStopIds, activeShift } = useFleet();
  return <ol className={'journey-timeline' + (compact ? ' compact' : '')}>{stops.map((stop, index) => {
    const selected = stop.id === selectedStudent?.stopId;
    const completed = completedStopIds.includes(stop.id);
    return <li key={stop.id} className={(selected ? 'your-stop ' : '') + (completed ? 'completed' : '')}>
      <span className="timeline-node">{completed ? <Check size={12} /> : index === stops.length - 1 ? <GraduationCap size={13} /> : <span />}</span>
      <div><strong>{stop.name.split(' (')[0]}</strong><small>{selected ? activeShift === 'morning' ? 'Your pickup point' : 'Your drop-off point' : index === stops.length - 1 ? 'School campus' : 'Route checkpoint'}</small></div>
      <time>{(activeShift === 'morning' ? stop.scheduledPickup : stop.scheduledDropoff)?.replace(' AM', '').replace(' PM', '')}</time>
    </li>;
  })}</ol>;
}
