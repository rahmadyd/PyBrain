import { useState } from 'react'
import type { VizScenario } from '../../types'
import { StepPlayer } from './StepPlayer'
import { DataStructuresVisualizer } from './DataStructuresVisualizer'
import { AlgorithmVisualizer } from './AlgorithmVisualizer'
import { VISUALIZER_SCENARIOS } from '../../data/visualizers'
import { Segmented } from '../ui/Extras'

function ScenarioGallery({ scenarios }: { scenarios: VizScenario[] }) {
  const [activeId, setActiveId] = useState(scenarios[0].id)
  const active = scenarios.find((s) => s.id === activeId) ?? scenarios[0]
  return (
    <div className="flex flex-col gap-3">
      {scenarios.length > 1 && (
        <Segmented
          size="sm"
          value={activeId}
          onChange={setActiveId}
          options={scenarios.map((s) => ({ value: s.id, label: s.name }))}
          className="self-start"
        />
      )}
      <StepPlayer scenario={active} />
    </div>
  )
}

export function Visualizer({ id }: { id: string }) {
  if (id === 'data-structures') return <DataStructuresVisualizer />
  if (id === 'algorithms') return <AlgorithmVisualizer />
  const scenarios = VISUALIZER_SCENARIOS[id]
  if (!scenarios || scenarios.length === 0) return null
  return <ScenarioGallery scenarios={scenarios} />
}
