import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { trpc } from '@/lib/trpc';
import { Plus, Edit2, Trash2, Play, Pause, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

export default function Chatbots() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedInstance, setSelectedInstance] = useState<string>('');
  const [chatbotName, setChatbotName] = useState('');
  const [chatbotDescription, setChatbotDescription] = useState('');

  const { data: instances } = trpc.whatsapp.listInstances.useQuery();
  const { data: chatbots, isLoading, refetch } = trpc.chatbots.listChatbots.useQuery(
    { instanceId: selectedInstance ? parseInt(selectedInstance) : 0 },
    { enabled: !!selectedInstance }
  );

  const createMutation = trpc.chatbots.createChatbot.useMutation({
    onSuccess: () => {
      toast.success('Chatbot creado exitosamente');
      setChatbotName('');
      setChatbotDescription('');
      setIsOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'Error al crear chatbot');
    },
  });

  const handleCreateChatbot = async () => {
    if (!selectedInstance || !chatbotName.trim()) {
      toast.error('Por favor completa los campos requeridos');
      return;
    }

    createMutation.mutate({
      instanceId: parseInt(selectedInstance),
      name: chatbotName,
      description: chatbotDescription || undefined,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Constructor de Chatbots</h1>
            <p className="text-muted-foreground mt-2">
              Crea y gestiona chatbots inteligentes con flujos de conversación
            </p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="lg" disabled={!selectedInstance}>
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Chatbot
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Crear Nuevo Chatbot</DialogTitle>
                <DialogDescription>
                  Configura un nuevo chatbot para tu instancia de WhatsApp
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Nombre del Chatbot *</label>
                  <Input
                    placeholder="Ej: Atención al Cliente, Soporte Técnico..."
                    value={chatbotName}
                    onChange={(e) => setChatbotName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Descripción</label>
                  <Textarea
                    placeholder="Describe el propósito del chatbot"
                    value={chatbotDescription}
                    onChange={(e) => setChatbotDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                <Button
                  onClick={handleCreateChatbot}
                  disabled={createMutation.isPending}
                  className="w-full"
                >
                  {createMutation.isPending ? 'Creando...' : 'Crear Chatbot'}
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

        {/* Chatbots Grid */}
        {selectedInstance ? (
          isLoading ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">Cargando chatbots...</p>
              </CardContent>
            </Card>
          ) : chatbots && chatbots.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {chatbots.map((chatbot: any) => (
                <Card key={chatbot.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{chatbot.name}</CardTitle>
                        {chatbot.description && (
                          <CardDescription className="mt-2">{chatbot.description}</CardDescription>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-sm text-muted-foreground">
                      <p>Nodos: {chatbot.nodes?.length || 0}</p>
                      <p>Conexiones: {chatbot.edges?.length || 0}</p>
                    </div>

                    <div className="flex gap-2 pt-4">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          // Navegar al editor del chatbot
                          toast.info('Editor de chatbot - Próximamente');
                        }}
                      >
                        <Edit2 className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                      <Button variant="outline" size="sm">
                        <Play className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <BarChart3 className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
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
                  No hay chatbots creados para esta instancia
                </p>
                <Button onClick={() => setIsOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Primer Chatbot
                </Button>
              </CardContent>
            </Card>
          )
        ) : (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">
                Selecciona una instancia para ver y gestionar chatbots
              </p>
            </CardContent>
          </Card>
        )}

        {/* Info Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">💡 Cómo Usar el Constructor de Chatbots</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-800 space-y-2">
            <p>
              <strong>1. Crear un Chatbot:</strong> Selecciona una instancia y haz clic en "Nuevo Chatbot"
            </p>
            <p>
              <strong>2. Diseñar el Flujo:</strong> Arrastra y suelta nodos para crear tu flujo de conversación
            </p>
            <p>
              <strong>3. Configurar Nodos:</strong> Cada nodo puede ser un mensaje, condición o acción
            </p>
            <p>
              <strong>4. Conectar Nodos:</strong> Dibuja líneas entre nodos para definir el flujo
            </p>
            <p>
              <strong>5. Activar Chatbot:</strong> Activa el chatbot para que responda automáticamente
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
