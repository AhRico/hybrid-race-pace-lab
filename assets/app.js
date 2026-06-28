import { Application } from '@hotwired/stimulus'
import '@hotwired/turbo'

import PaceConverterController from './controllers/pace_converter_controller.js'
import RaceSimulatorController from './controllers/race_simulator_controller.js'
import RunSimulatorController from './controllers/run_simulator_controller.js'
import StrategyAnalyzerController from './controllers/strategy_analyzer_controller.js'
import NutritionCalcController from './controllers/nutrition_calc_controller.js'

const app = Application.start()
app.register('pace-converter',    PaceConverterController)
app.register('race-simulator',    RaceSimulatorController)
app.register('run-simulator',     RunSimulatorController)
app.register('strategy-analyzer', StrategyAnalyzerController)
app.register('nutrition-calc',    NutritionCalcController)
