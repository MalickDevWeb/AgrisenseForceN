import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/contexts/NotificationsContext';
import { X, Plus } from 'lucide-react';

export function NotificationsPanel() {
  const { reminders, scheduleReminder, cancelReminder, requestPermission } = useNotifications();
  const [minutes, setMinutes] = useState<number>(10);
  const [message, setMessage] = useState<string>('Il vous reste 10 min pour arroser');

  const add = async () => {
    const perm = await requestPermission();
    if (perm !== 'granted') {
      alert('Permissions de notification non accordées - autorisez-les dans votre navigateur');
      return;
    }
    const t = Date.now() + Math.max(1000, minutes * 60_000);
    scheduleReminder({ message, time: t });
  };

  return (
    <Card className="p-4">
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <input className="border rounded px-2 py-1 flex-1" value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <input type="number" min={1} className="w-24 border rounded px-2 py-1" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
          <div className="text-sm text-muted-foreground">minutes depuis maintenant</div>
          <Button onClick={add} className="ml-auto">
            <Plus className="mr-2 h-4 w-4" /> Ajouter
          </Button>
        </div>

        <div>
          <h4 className="text-sm font-semibold mb-2">Rappels programmés</h4>
          <div className="space-y-2">
            {reminders.length === 0 && <div className="text-sm text-muted-foreground">Aucun rappel</div>}
            {reminders.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-2 bg-muted/20 p-2 rounded">
                <div>
                  <div className="font-medium">{r.message}</div>
                  <div className="text-xs text-muted-foreground">{new Date(r.time).toLocaleString()}</div>
                </div>
                <div>
                  <Button variant="outline" onClick={() => cancelReminder(r.id)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
