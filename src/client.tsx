import {hydrateRoot} from 'react-dom/client';
import AcademicPage from './academic-page';
import {readIssues} from './radar-data';

const lang=document.documentElement.lang==='en'?'en':'zh';
const seed=readIssues(document.getElementById('radar-data')!.textContent!);
hydrateRoot(document.getElementById('page')!,<AcademicPage lang={lang} initialIssues={seed}/>);
