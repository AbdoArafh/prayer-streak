import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, startOfWeek, addDays, isSameDay } from "date-fns";
import { api } from "@/lib/api";
import { getPrayerTimes, PRAYER_NAMES } from "@/lib/prayer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { requestNotificationPermission, schedulePrayerNotifications } from "@/lib/notifications";
import { Bell, Flame } from "lucide-react";
import { calculateStreak } from "@/lib/streak";
import { toast } from "sonner";
import confetti from "canvas-confetti";

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const [selectedDate] = useState(new Date());

  const { data: logs = [] } = useQuery({
    queryKey: ["prayers"],
    queryFn: api.prayers.getLogs,
  });

  const streak = calculateStreak(logs);

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      schedulePrayerNotifications();
      alert("Notifications enabled!");
    }
  };

  const logMutation = useMutation({
    mutationFn: api.prayers.log,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["prayers"] }),
  });

  const startOfSatWeek = startOfWeek(selectedDate, { weekStartsOn: 6 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfSatWeek, i));

  const isChecked = (date: Date, prayer: string) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return logs.some((l: any) => l.date === dateStr && l.prayer_name === prayer && l.status === 1);
  };

  const handleToggle = (date: Date, prayer: string, currentStatus: boolean) => {
    const dateStr = format(date, "yyyy-MM-dd");
    logMutation.mutate(
      {
        date: dateStr,
        prayer_name: prayer,
        status: !currentStatus,
      },
      {
        onSuccess: () => {
          if (!currentStatus) {
            toast.success(`Logged ${prayer} prayer!`);
            
            // Check if this was the 5th prayer for this day
            const dayLogs = logs.filter((l: any) => l.date === dateStr && l.status === 1);
            // Since the mutation just succeeded, we check if there were 4 already logged
            if (dayLogs.length === 4) {
              toast.success("MashaAllah! All prayers completed for today!", {
                description: "Keep up the great work!",
                duration: 5000,
              });
              confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#f97316', '#fbbf24', '#10b981']
              });
            }
          } else {
            toast.info(`Unlogged ${prayer} prayer`);
          }
        },
        onError: (err: any) => {
          toast.error(err.message);
        }
      }
    );
  };

  const prayerTimes = getPrayerTimes(selectedDate);

  return (
    <div className="container mx-auto p-4 space-y-8">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold">Prayer Streak</h1>
          {streak > 0 && (
            <div className="flex items-center gap-1 bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full font-bold">
              <Flame className="h-5 w-5" />
              <span>{streak}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={handleEnableNotifications} title="Enable Notifications">
            <Bell className="h-4 w-4" />
          </Button>
          <span>{user?.email}</span>
          <Button variant="outline" onClick={logout}>Logout</Button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Today's Prayers (Alexandria)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {PRAYER_NAMES.map((name) => (
                <div key={name} className="flex justify-between items-center p-2 border-b">
                  <span className="capitalize font-medium">{name}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-muted-foreground">{format(prayerTimes[name], "hh:mm a")}</span>
                    <Checkbox
                      checked={isChecked(selectedDate, name)}
                      onCheckedChange={() => handleToggle(selectedDate, name, isChecked(selectedDate, name))}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly Tracker (Starts Saturday)</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Day</TableHead>
                  {PRAYER_NAMES.map(p => <TableHead key={p} className="capitalize">{p[0]}</TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {weekDays.map((day) => (
                  <TableRow key={day.toISOString()} className={isSameDay(day, new Date()) ? "bg-muted/50" : ""}>
                    <TableCell className="font-medium">{format(day, "EEE")}</TableCell>
                    {PRAYER_NAMES.map((p) => (
                      <TableCell key={p}>
                        <Checkbox
                          checked={isChecked(day, p)}
                          onCheckedChange={() => handleToggle(day, p, isChecked(day, p))}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      
      <div className="flex justify-center">
         <Button asChild variant="link">
            <a href="/leaderboard">View Public Leaderboard</a>
         </Button>
      </div>
    </div>
  );
};

export default Dashboard;
