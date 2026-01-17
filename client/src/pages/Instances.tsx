import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { trpc } from '@/lib/trpc';
import { Plus, Trash2, Copy, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function Instances() {
  const [newInstanceName, setNewInstanceName] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const { data: instances, isLoading, refetch } = trpc.whatsapp.listInstances.useQuery();
  const createMutation = trpc.whatsapp.createInstance.useMutation({
    onSuccess: () => {
      toast.success('Instancia creada exitosamente');
      setNewInstanceName('');
      setIsOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'Error al crear instancia');
    },
  });

  const deleteMutation = trpc.whatsapp.disconnectInstance.useMutation({
    onSuccess: () => {
      toast.success('Instancia desconectada');
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'Error al desconectar');
    },
  });

  const handleCreateInstance = async () => {
    if (!newInstanceName.trim()) {
      toast.error('Por favor ingresa un nombre para la instancia');
      return;
    }
    createMutation.mutate({ instanceName: newInstanceName });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'connecting':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'connected':
        return 'Conectado';
      case 'connecting':
        return 'Conectando...';
      case 'error':
        return 'Error';
      default:
        return 'Desconectado';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Instancias de WhatsApp</h1>
            <p className="text-muted-foreground mt-2">
              Gestiona todas tus conexiones de WhatsApp
            </p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="lg">
                <Plus className="mr-2 h-4 w-4" />
                Nueva Instancia
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Crear Nueva Instancia</DialogTitle>
                <DialogDescription>
                  Ingresa un nombre para tu nueva instancia de WhatsApp
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="Ej: Mi Negocio, Soporte, Marketing..."
                  value={newInstanceName}
                  onChange={(e) => setNewInstanceName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleCreateInstance()}
                />
                <Button
                  onClick={handleCreateInstance}
                  disabled={createMutation.isPending}
                  className="w-full"
                >
                  {createMutation.isPending ? 'Creando...' : 'Crear Instancia'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Instances List */}
        {isLoading ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">Cargando instancias...</p>
            </CardContent>
          </Card>
        ) : instances && instances.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {instances.map((instance) => (
              <Card key={instance.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{instance.instanceName}</CardTitle>
                      <CardDescription className="mt-2 flex items-center gap-2">
                        {getStatusIcon(instance.status)}
                        {getStatusLabel(instance.status)}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                  {instance.phoneNumber && (
                    <div>
                      <p className="text-sm text-muted-foreground">Número</p>
                      <p className="font-mono text-sm">{instance.phoneNumber}</p>
                    </div>
                  )}

                  {instance.qrCode && (instance.status === 'connecting' || instance.status === 'qr_ready') && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Código QR</p>
                      <img
                        src={instance.qrCode}
                        alt="QR Code"
                        className="w-full border rounded"
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        Escanea este código con tu teléfono
                      </p>
                    </div>
                  )}

                  {instance.errorMessage && (
                    <div className="bg-red-50 border border-red-200 rounded p-2">
                      <p className="text-xs text-red-700">{instance.errorMessage}</p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-4">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Copy className="h-4 w-4 mr-2" />
                      Ver
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteMutation.mutate({ instanceId: instance.id })}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">
                No tienes instancias configuradas
              </p>
              <Button onClick={() => setIsOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Primera Instancia
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
