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
import { insertMealClientSchema, type Meal } from "@shared/schema";
import { z } from "zod";
import { Plus, Trash2, Flame, Apple } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const formSchema = insertMealClientSchema.extend({
  date: z.string().min(1, "Tarih gerekli"),
  calories: z.coerce.number().min(0, "Kalori 0 veya daha fazla olmalı"),
  protein: z.coerce.number().min(0, "Protein 0 veya daha fazla olmalı"),
  carbs: z.coerce.number().min(0, "Karbonhidrat 0 veya daha fazla olmalı"),
  fats: z.coerce.number().min(0, "Yağ 0 veya daha fazla olmalı"),
});

type FormValues = z.infer<typeof formSchema>;

export default function Meals() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: meals = [], isLoading } = useQuery<Meal[]>({
    queryKey: ['/api/meals', selectedDate],
    queryFn: () => fetch(`/api/meals?date=${selectedDate}`).then(res => res.json()),
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      mealType: "Kahvaltı",
      date: selectedDate,
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      notes: "",
    },
  });

  const createMealMutation = useMutation({
    mutationFn: (data: FormValues) => 
      apiRequest('POST', '/api/meals', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meals'] });
      toast({ title: "Öğün eklendi", description: "Öğününüz başarıyla kaydedildi." });
      setDialogOpen(false);
      form.reset({
        name: "",
        mealType: "Kahvaltı",
        date: selectedDate,
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0,
        notes: "",
      });
    },
    onError: () => {
      toast({ title: "Hata", description: "Öğün eklenirken bir hata oluştu.", variant: "destructive" });
    },
  });

  const deleteMealMutation = useMutation({
    mutationFn: (id: string) => 
      apiRequest('DELETE', `/api/meals/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meals'] });
      toast({ title: "Öğün silindi", description: "Öğününüz başarıyla silindi." });
    },
  });

  const onSubmit = (data: FormValues) => {
    createMealMutation.mutate(data);
  };

  const totalNutrition = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fats: acc.fats + meal.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  const mealTypes = ["Kahvaltı", "Ara Öğün", "Öğle", "İkindi", "Akşam"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-meals-title">Beslenme Takibi</h1>
          <p className="text-muted-foreground" data-testid="text-meals-subtitle">
            Günlük öğünlerinizi kaydedin ve beslenmenizi takip edin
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
              <Button data-testid="button-add-meal">
                <Plus className="w-4 h-4 mr-2" />
                Öğün Ekle
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl" data-testid="dialog-add-meal">
              <DialogHeader>
                <DialogTitle>Yeni Öğün Ekle</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Öğün Adı</FormLabel>
                        <FormControl>
                          <Input placeholder="Örn: Yulaf Lapası" {...field} data-testid="input-meal-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="mealType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Öğün Türü</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-meal-type">
                              <SelectValue placeholder="Öğün türü seçin" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {mealTypes.map((type) => (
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
                      name="calories"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kalori</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="250" {...field} data-testid="input-calories" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="protein"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Protein (g)</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.1" placeholder="15" {...field} data-testid="input-protein" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="carbs"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Karbonhidrat (g)</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.1" placeholder="30" {...field} data-testid="input-carbs" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="fats"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Yağ (g)</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.1" placeholder="10" {...field} data-testid="input-fats" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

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
                    <Button type="submit" disabled={createMealMutation.isPending} data-testid="button-submit-meal">
                      {createMealMutation.isPending ? "Kaydediliyor..." : "Kaydet"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Kalori</CardTitle>
            <Flame className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-calories">{totalNutrition.calories}</div>
            <p className="text-xs text-muted-foreground">kcal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Protein</CardTitle>
            <Apple className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-protein">{totalNutrition.protein.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">gram</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Karbonhidrat</CardTitle>
            <Apple className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-carbs">{totalNutrition.carbs.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">gram</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Yağ</CardTitle>
            <Apple className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-fats">{totalNutrition.fats.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">gram</p>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Yükleniyor...</div>
      ) : meals.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Apple className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Henüz öğün eklenmedi</p>
            <p className="text-sm text-muted-foreground mt-2">İlk öğününüzü eklemek için yukarıdaki butona tıklayın</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {mealTypes.map((type) => {
            const typeMeals = meals.filter(meal => meal.mealType === type);
            if (typeMeals.length === 0) return null;

            return (
              <Card key={type}>
                <CardHeader>
                  <CardTitle className="text-lg">{type}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {typeMeals.map((meal) => (
                    <div 
                      key={meal.id} 
                      className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                      data-testid={`meal-item-${meal.id}`}
                    >
                      <div className="flex-1">
                        <h4 className="font-semibold" data-testid={`text-meal-name-${meal.id}`}>{meal.name}</h4>
                        <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
                          <span>{meal.calories} kcal</span>
                          <span>P: {meal.protein}g</span>
                          <span>K: {meal.carbs}g</span>
                          <span>Y: {meal.fats}g</span>
                        </div>
                        {meal.notes && (
                          <p className="text-sm text-muted-foreground mt-1">{meal.notes}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMealMutation.mutate(meal.id)}
                        disabled={deleteMealMutation.isPending}
                        data-testid={`button-delete-meal-${meal.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
