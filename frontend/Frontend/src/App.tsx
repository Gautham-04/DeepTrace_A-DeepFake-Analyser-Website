import { ThemeProvider }    from './contexts/ThemeContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { AnalysisProvider } from './contexts/AnalysisContext';
import { UploadProvider }   from './contexts/UploadContext';
import { AppRouter }        from './router';

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <AnalysisProvider>
          <UploadProvider>
            <AppRouter />
          </UploadProvider>
        </AnalysisProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}