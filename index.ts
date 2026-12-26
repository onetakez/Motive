import { registerRootComponent } from 'expo';
import './src/lib/background'; // must define the task before the app renders
import App from './src/App';

registerRootComponent(App);
