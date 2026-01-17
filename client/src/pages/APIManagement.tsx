import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { trpc } from '@/lib/trpc';
import { Plus, Copy, Trash2, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function APIManagement() {
  const [isCreateKeyOpen, setIsCreateKeyOpen] = useState(false);
  const [isCreateWebhookOpen, setIsCreateWebhookOpen] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [keyDescription, setKeyDescription] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookEvents, setWebhookEvents] = useState<string[]>([]);
  const [showKey, setShowKey] = useState(false);
  const [generatedKey, setGeneratedKey] = useState('');

  const { data: apiKeys } = trpc.api.listAPIKeys.useQuery();
  const { data: webhooks } = trpc.api.listWebhooks.useQuery();
  const { data: availablePermissions } = trpc.api.getAvailablePermissions.useQuery();
  const { data: availableEvents } = trpc.api.getAvailableEvents.useQuery();
  const { data: documentation } = trpc.api.getAPIDocumentation.useQuery();

  const createKeyMutation = trpc.api.createAPIKey.useMutation({
    onSuccess: (data) => {
      setGeneratedKey(data.apiKey.key);
      toast.success('API key creada exitosamente');
    },
    onError: (error) => {
      toast.error(error.message || 'Error al crear API key');
    },
  });

  const createWebhookMutation = trpc.api.createWebhook.useMutation({
    onSuccess: () => {
      toast.success('Webhook creado exitosamente');
      setWebhookUrl('');
      setWebhookEvents([]);
      setIsCreateWebhookOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || 'Error al crear webhook');
    },
  });

  const handleCreateKey = () => {
    if (!keyName.trim()) {
      toast.error('Por favor ingresa un nombre para la clave');
      return;
    }

    createKeyMutation.mutate({
      name: keyName,
      description: keyDescription,
    });
  };

  const handleCreateWebhook = () => {
    if (!webhookUrl.trim() || webhookEvents.length === 0) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    createWebhookMutation.mutate({
      url: webhookUrl,
      events: webhookEvents,
    });
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    toast.success('Clave copiada al portapapeles');
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Gestión de API</h1>
            <p className="text-muted-foreground mt-2">
              Administra claves de API y webhooks para integraciones
            </p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="keys" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="keys">Claves de API</TabsTrigger>
            <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
            <TabsTrigger value="docs">Documentación</TabsTrigger>
          </TabsList>

          {/* API Keys Tab */}
          <TabsContent value="keys" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Tus Claves de API</h2>
              <Dialog open={isCreateKeyOpen} onOpenChange={setIsCreateKeyOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Nueva Clave
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Crear Nueva Clave de API</DialogTitle>
                    <DialogDescription>
                      Genera una nueva clave para acceder a la API
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="key-name">Nombre</Label>
                      <Input
                        id="key-name"
                        placeholder="ej: Integración CRM"
                        value={keyName}
                        onChange={(e) => setKeyName(e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="key-desc">Descripción (Opcional)</Label>
                      <Input
                        id="key-desc"
                        placeholder="ej: Para sincronizar contactos"
                        value={keyDescription}
                        onChange={(e) => setKeyDescription(e.target.value)}
                      />
                    </div>

                    {generatedKey && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm font-semibold text-blue-900 mb-2">
                          Tu clave de API (guárdala en un lugar seguro):
                        </p>
                        <div className="flex gap-2">
                          <code className="flex-1 bg-white p-2 rounded border text-sm font-mono break-all">
                            {showKey ? generatedKey : '•'.repeat(40)}
                          </code>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowKey(!showKey)}
                          >
                            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCopyKey(generatedKey)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}

                    <Button
                      onClick={handleCreateKey}
                      disabled={createKeyMutation.isPending || !!generatedKey}
                      className="w-full"
                    >
                      {createKeyMutation.isPending ? 'Creando...' : 'Crear Clave'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* API Keys List */}
            <div className="space-y-3">
              {apiKeys?.apiKeys?.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center text-muted-foreground">
                    No tienes claves de API. Crea una para comenzar.
                  </CardContent>
                </Card>
              ) : (
                apiKeys?.apiKeys?.map((key: any) => (
                  <Card key={key.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-base">{key.name}</CardTitle>
                          <CardDescription>{key.id}</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Webhooks Tab */}
          <TabsContent value="webhooks" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Webhooks</h2>
              <Dialog open={isCreateWebhookOpen} onOpenChange={setIsCreateWebhookOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo Webhook
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Crear Nuevo Webhook</DialogTitle>
                    <DialogDescription>
                      Configura un webhook para recibir eventos en tiempo real
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="webhook-url">URL del Webhook</Label>
                      <Input
                        id="webhook-url"
                        type="url"
                        placeholder="https://tu-servidor.com/webhook"
                        value={webhookUrl}
                        onChange={(e) => setWebhookUrl(e.target.value)}
                      />
                    </div>

                    <div>
                      <Label>Eventos a Suscribirse</Label>
                      <div className="space-y-2 mt-2">
                        {availableEvents?.events?.map((event: any) => (
                          <div key={event.value} className="flex items-center gap-2">
                            <Checkbox
                              id={event.value}
                              checked={webhookEvents.includes(event.value)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setWebhookEvents([...webhookEvents, event.value]);
                                } else {
                                  setWebhookEvents(webhookEvents.filter(e => e !== event.value));
                                }
                              }}
                            />
                            <label
                              htmlFor={event.value}
                              className="text-sm cursor-pointer flex-1"
                            >
                              <div className="font-medium">{event.value}</div>
                              <div className="text-xs text-muted-foreground">{event.description}</div>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Button
                      onClick={handleCreateWebhook}
                      disabled={createWebhookMutation.isPending}
                      className="w-full"
                    >
                      {createWebhookMutation.isPending ? 'Creando...' : 'Crear Webhook'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Webhooks List */}
            <div className="space-y-3">
              {webhooks?.webhooks?.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center text-muted-foreground">
                    No tienes webhooks configurados. Crea uno para recibir eventos.
                  </CardContent>
                </Card>
              ) : (
                webhooks?.webhooks?.map((webhook: any) => (
                  <Card key={webhook.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            {webhook.isActive ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-yellow-500" />
                            )}
                            <CardTitle className="text-base">{webhook.url}</CardTitle>
                          </div>
                          <CardDescription className="mt-1">
                            {webhook.events?.length || 0} eventos suscritos
                          </CardDescription>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Documentation Tab */}
          <TabsContent value="docs" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Documentación de API</CardTitle>
                <CardDescription>
                  Información sobre cómo usar la API REST
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {documentation?.documentation && (
                  <>
                    <div>
                      <h3 className="font-semibold mb-2">Base URL</h3>
                      <code className="bg-gray-100 p-2 rounded block">
                        {documentation.documentation.baseUrl}
                      </code>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-2">Autenticación</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {documentation.documentation.authentication}
                      </p>
                      <code className="bg-gray-100 p-2 rounded block text-sm">
                        Authorization: Bearer sk_your_api_key
                      </code>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-2">Endpoints Principales</h3>
                      <div className="space-y-2">
                        {Object.entries(documentation.documentation.endpoints).map(([category, endpoints]: any) => (
                          <div key={category}>
                            <p className="text-sm font-medium capitalize">{category}</p>
                            <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                              {Object.entries(endpoints).map(([method, endpoint]: any) => (
                                <li key={method}>
                                  <code className="bg-gray-50 px-2 py-1 rounded">{endpoint}</code>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-900">📚 Recursos Adicionales</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-blue-800 space-y-2">
                <p>
                  <strong>Guía Completa:</strong> Consulta nuestra documentación completa en{' '}
                  <code className="bg-blue-100 px-2 py-1 rounded">docs.turbozapp.com</code>
                </p>
                <p>
                  <strong>Ejemplos:</strong> Encuentra ejemplos de código en múltiples lenguajes
                </p>
                <p>
                  <strong>Soporte:</strong> Contacta a nuestro equipo en support@turbozapp.com
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
