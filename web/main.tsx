import { createRoot } from 'react-dom/client';
import '@fontsource-variable/geist';
import '@fontsource-variable/newsreader';
import Home from '../app/page';
import { ViewerBoundary } from '../app/ViewerBoundary';
import '../app/globals.css';
import '../app/workspace.css';
import '../app/course.css';
createRoot(document.getElementById('root')!).render(<ViewerBoundary><Home /></ViewerBoundary>);
