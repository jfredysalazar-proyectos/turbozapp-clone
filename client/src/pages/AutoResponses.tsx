import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { trpc } from '@/lib/trpc';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AutoResponses() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedInstance, setSelectedInstance] = useState<string>('');
  const [keyword, setKeyword] = useState('');
  const [response, setResponse] = useState('');
  const [matchType, setMatchType] = useState<'exact' | 'contains' | 'startsWith'>('contains');

  const { data: instances } = trpc.whatsapp.listInstances.useQuery();
  const { data: autoResponses, isLoading, refetch } = trpc.autoResponses.listAutoResponses.useQuery(
    { instanceId: selectedInstance ? parseInt(selectedInstance) : 0 },
    { enabled: !!selectedInstance }
  );

  const { data: stats } = trpc.autoResponses.getAutoResponseStats.useQuery(
    { instanceId: selectedInstance ? parseInt(selectedInstance) : 0 },
    { enabled: !!selectedInstance }
  );

  const createMutation = trpc.autoResponses.createAutoResponse.useMutation({
    onSuccess: () => {
      toast.success('Autorespuesta creada exitosamente');
      setKeyword('');
      setResponse('');
      setMatchType('contains');
      setIsOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'Error al crear autorespuesta');
    },
  });

  const handleCreateAutoResponse = async () => {
    if (!selectedInstance || !keyword.trim() || !response.trim()) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    createMutation.mutate({
      instanceId: parseInt(selectedInstance),
      keyword,
      response,
      matchType,
    });
  };

  const getMatchTypeLabel = (type: string) => {
    switch (type) {
      case 'exact':
        return 'Coincidencia Exacta';
      case 'startsWith':
        return 'Comienza Con';
      case 'contains':
        return 'Contiene';
      default:
        return type;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Autorespuestas</h1>
            <p className="text-muted-foreground mt-2">
              Configura respuestas automáticas basadas en palabras clave
            </p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="lg" disabled={!selectedInstance}>
                <Plus className="mr-2 h-4 w-4" />
                Nueva Autorespuesta
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Crear Nueva Autorespuesta</DialogTitle>
                <DialogDescription>
                  Configura una respuesta automática para una palabra clave
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Tipo de Coincidencia</label>
                  <Select value={matchType} onValueChange={(value: any) => setMatchType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="exact">Coincidencia Exacta</SelectItem>
                      <SelectItem value="startsWith">Comienza Con</SelectItem>
                      <SelectItem value="contains">Contiene</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Palabra Clave *</label>
                  <Input
                    placeholder="Ej: hola, ayuda, precio..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Respuesta Automática *</label>
                  <Textarea
                    placeholder="Escribe la respuesta que se enviará automáticamente"
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    rows={5}
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Máximo 4096 caracteres
                  </p>
                </div>

                <Button
                  onClick={handleCreateAutoResponse}
                  disabled={createMutation.isPending}
                  className="w-full"
                >
                  {createMutation.isPending ? 'Creando...' : 'Crear Autorespuesta'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Instance Selector */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Selecciona una Instancia</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedInstance} onValueChange={setSelectedInstance}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una instancia de WhatsApp" />
              </SelectTrigger>
              <SelectContent>
                {instances?.map((instance) => (
                  <SelectItem key={instance.id} value={instance.id.toString()}>
                    {instance.instanceName} ({instance.phoneNumber || 'No conectado'})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Stats */}
        {selectedInstance && stats && (
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Activas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.active}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Inactivas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-600">{stats.inactive}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Auto Responses Table */}
        {selectedInstance ? (
          isLoading ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">Cargando autorespuestas...</p>
              </CardContent>
            </Card>
          ) : autoResponses && autoResponses.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Autorespuestas Configuradas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Palabra Clave</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Respuesta</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {autoResponses.map((ar) => (
                        <TableRow key={ar.id}>
                          <TableCell className="font-medium">{ar.keyword}</TableCell>
                          <TableCell>{getMatchTypeLabel(ar.matchType as string)}</TableCell>
                          <TableCell className="max-w-xs truncate">
                            {ar.response}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={ar.isActive as boolean}
                                disabled
                              />
                              <span className="text-sm">
                                {ar.isActive ? 'Activa' : 'Inactiva'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm">
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground mb-4">
                  No hay autorespuestas configuradas para esta instancia
                </p>
                <Button onClick={() => setIsOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Primera Autorespuesta
                </Button>
              </CardContent>
            </Card>
          )
        ) : (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">
                Selecciona una instancia para ver y gestionar autorespuestas
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
