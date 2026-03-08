import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertWorkoutClientSchema, type Workout } from "@shared/schema";
import { z } from "zod";
import { Plus, Trash2, Activity, Clock, Flame } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const formSchema = insertWorkoutClientSchema.extend({
  date: z.string().min(1, "Tarih gerekli"),
  duration: z.coerce.number().min(1, "Süre en az 1 dakika olmalı"),
  caloriesBurned: z.coerce.number().min(0).optional().nullable(),
});

type FormValues = z.infer<typeof formSchema>;

export default function Workouts() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: workouts = [], isLoading } = useQuery<Workout[]>({
    queryKey: ['/api/workouts', selectedDate],
    queryFn: () => fetch(`/api/workouts?date=${selectedDate}`).then(res => res.json()),
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      type: "Kardiyo",
      date: selectedDate,
      duration: 0,
      caloriesBurned: null,
      exercises: "",
      notes: "",
    },
  });

  const createWorkoutMutation = useMutation({
    mutationFn: (data: FormValues) => 
      apiRequest('POST', '/api/workouts', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      toast({ title: "Antrenman eklendi", description: "Antrenmanınız başarıyla kaydedildi." });
      setDialogOpen(false);
      form.reset({
        name: "",
        type: "Kardiyo",
        date: selectedDate,
        duration: 0,
        caloriesBurned: null,
        exercises: "",
        notes: "",
      });
    },
    onError: () => {
      toast({ title: "Hata", description: "Antrenman eklenirken bir hata oluştu.", variant: "destructive" });
    },
  });

  const deleteWorkoutMutation = useMutation({
    mutationFn: (id: string) => 
      apiRequest('DELETE', `/api/workouts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      toast({ title: "Antrenman silindi", description: "Antrenmanınız başarıyla silindi." });
    },
  });

  const onSubmit = (data: FormValues) => {
    createWorkoutMutation.mutate(data);
  };

  const totalStats = workouts.reduce(
    (acc, workout) => ({
      duration: acc.duration + workout.duration,
      calories: acc.calories + (workout.caloriesBurned || 0),
      count: acc.count + 1,
    }),
    { duration: 0, calories: 0, count: 0 }
  );

  const workoutTypes = ["Kardiyo", "Güç Antrenmanı", "Yoga", "Pilates", "Yürüyüş", "Koşu", "Bisiklet", "Yüzme", "Diğer"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-workouts-title">Egzersiz Takibi</h1>
          <p className="text-muted-foreground" data-testid="text-workouts-subtitle">
            Antrenmanlarınızı kaydedin ve ilerlemelerinizi izleyin
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-auto"
            data-testid="input-date"
          />
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-workout">
                <Plus className="w-4 h-4 mr-2" />
                Antrenman Ekle
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl" data-testid="dialog-add-workout">
              <DialogHeader>
                <DialogTitle>Yeni Antrenman Ekle</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Antrenman Adı</FormLabel>
                        <FormControl>
                          <Input placeholder="Örn: Sabah Koşusu" {...field} data-testid="input-workout-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Antrenman Türü</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-workout-type">
                              <SelectValue placeholder="Antrenman türü seçin" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {workoutTypes.map((type) => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Süre (dakika)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="30" {...field} data-testid="input-duration" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="caloriesBurned"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Yakılan Kalori (Opsiyonel)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="250" 
                              {...field} 
                              value={field.value ?? ""}
                              onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                              data-testid="input-calories-burned" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="exercises"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Egzersizler (Opsiyonel)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Örn: Squat 3x12, Bench Press 3x10..." 
                            {...field} 
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value || null)}
                            data-testid="textarea-exercises" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notlar (Opsiyonel)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Ek notlar..." 
                            {...field} 
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value || null)}
                            data-testid="textarea-notes" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-2 justify-end">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setDialogOpen(false)}
                      data-testid="button-cancel"
                    >
                      İptal
                    </Button>
                    <Button type="submit" disabled={createWorkoutMutation.isPending} data-testid="button-submit-workout">
                      {createWorkoutMutation.isPending ? "Kaydediliyor..." : "Kaydet"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Antrenman</CardTitle>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-workouts">{totalStats.count}</div>
            <p className="text-xs text-muted-foreground">antrenman</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Süre</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-duration">{totalStats.duration}</div>
            <p className="text-xs text-muted-foreground">dakika</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Yakılan Kalori</CardTitle>
            <Flame className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-calories-burned">{totalStats.calories}</div>
            <p className="text-xs text-muted-foreground">kcal</p>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Yükleniyor...</div>
      ) : workouts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Henüz antrenman eklenmedi</p>
            <p className="text-sm text-muted-foreground mt-2">İlk antrenmanınızı eklemek için yukarıdaki butona tıklayın</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {workouts.map((workout) => (
            <Card key={workout.id} data-testid={`workout-item-${workout.id}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Activity className="w-5 h-5 text-primary" />
                      <h3 className="text-lg font-semibold" data-testid={`text-workout-name-${workout.id}`}>{workout.name}</h3>
                      <span className="text-sm text-muted-foreground">• {workout.type}</span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {workout.duration} dakika
                      </span>
                      {workout.caloriesBurned && (
                        <span className="flex items-center gap-1">
                          <Flame className="w-4 h-4" />
                          {workout.caloriesBurned} kcal
                        </span>
                      )}
                    </div>
                    {workout.exercises && (
                      <div className="bg-muted/30 p-3 rounded-lg mb-2">
                        <p className="text-sm font-medium mb-1">Egzersizler:</p>
                        <p className="text-sm text-muted-foreground whitespace-pre-line">{workout.exercises}</p>
                      </div>
                    )}
                    {workout.notes && (
                      <p className="text-sm text-muted-foreground italic">{workout.notes}</p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteWorkoutMutation.mutate(workout.id)}
                    disabled={deleteWorkoutMutation.isPending}
                    data-testid={`button-delete-workout-${workout.id}`}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
