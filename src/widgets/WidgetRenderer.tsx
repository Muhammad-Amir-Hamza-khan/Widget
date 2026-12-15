import type { WidgetInstance } from '../types/dreamdesk';
import { DigitalClockWidget } from './DigitalClockWidget';
import { CalendarWidget } from './CalendarWidget';
import { WeatherWidget } from './WeatherWidget';
import { SystemMonitorWidget } from './SystemMonitorWidget';
import { BatteryWidget } from './BatteryWidget';
import { MusicPlayerWidget } from './MusicPlayerWidget';
import { DrivesWidget } from './DrivesWidget';
import { NotesWidget } from './NotesWidget';
import { LauncherWidget } from './LauncherWidget';
import { CustomPcWidget } from './CustomPcWidget';

export function WidgetRenderer({ widget }: { widget: WidgetInstance }) {
  switch (widget.type) {
    case 'clock':
      return <DigitalClockWidget widget={widget} />;
    case 'calendar':
      return <CalendarWidget widget={widget} />;
    case 'weather':
      return <WeatherWidget widget={widget} />;
    case 'system':
      return <SystemMonitorWidget widget={widget} />;
    case 'battery':
      return <BatteryWidget widget={widget} />;
    case 'music':
      return <MusicPlayerWidget widget={widget} />;
    case 'drives':
      return <DrivesWidget widget={widget} />;
    case 'notes':
      return <NotesWidget widget={widget} />;
    case 'launcher':
      return <LauncherWidget widget={widget} />;
    case 'custom':
      return <CustomPcWidget widget={widget} />;
    default:
      return null;
  }
}
