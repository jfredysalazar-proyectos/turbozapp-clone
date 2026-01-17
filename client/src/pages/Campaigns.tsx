import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { trpc } from '@/lib/trpc';
import { Plus, Send, Pause, Trash2, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';
import { useLocation } from 'wouter';

export default function Campaigns() {
  const [, setLocation] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedInstance, setSelectedInstance] = useState<string>('');
  const [campaignName, setCampaignName] = useState('');
  const [campaignMessage, setCampaignMessage] = useState('');
  const [selectedContacts, setSelectedContacts] = useState<number[]>([]);

  const { data: campaigns, isLoading, refetch } = trpc.campaigns.listCampaigns.useQuery({});
  const { data: instances } = trpc.whatsapp.listInstances.useQuery();
  const { data: contacts } = trpc.contacts.listContacts.useQuery();

  const createMutation = trpc.campaigns.createCampaign.useMutation({
    onSuccess: () => {
      toast.success('Campaña creada exitosamente');
      setCampaignName('');
      setCampaignMessage('');
      setSelectedContacts([]);
      setSelectedInstance('');
      setIsOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'Error al crear campaña');
    },
  });

  const startMutation = trpc.campaigns.startCampaign.useMutation({
    onSuccess: () => {
      toast.success('Campaña iniciada');
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'Error al iniciar campaña');
    },
  });

  const handleCreateCampaign = async () => {
    if (!selectedInstance || !campaignName.trim() || !campaignMessage.trim() || selectedContacts.length === 0) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    createMutation.mutate({
      instanceId: parseInt(selectedInstance),
      name: campaignName,
      message: campaignMessage,
      recipientIds: selectedContacts,
    });
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { bg: string; text: string }> = {
      draft: { bg: 'bg-gray-100', text: 'text-gray-800' },
      scheduled: { bg: 'bg-blue-100', text: 'text-blue-800' },
      running: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      paused: { bg: 'bg-orange-100', text: 'text-orange-800' },
      completed: { bg: 'bg-green-100', text: 'text-green-800' },
      failed: { bg: 'bg-red-100', text: 'text-red-800' },
    };

    const badge = badges[status] || badges.draft;
    return (
      <span className={`inline-flex items-center rounded-full ${badge.bg} px-2 py-1 text-xs font-medium ${badge.text}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Campañas de Mensajería</h1>
            <p className="text-muted-foreground mt-2">
              Crea y gestiona campañas de envío masivo de mensajes
            </p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="lg">
                <Plus className="mr-2 h-4 w-4" />
                Nueva Campaña
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Crear Nueva Campaña</DialogTitle>
                <DialogDescription>
                  Configura una campaña de mensajería masiva
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Instancia de WhatsApp *</label>
                  <Select value={selectedInstance} onValueChange={setSelectedInstance}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una instancia" />
                    </SelectTrigger>
                    <SelectContent>
                      {instances?.map((instance) => (
                        <SelectItem key={instance.id} value={instance.id.toString()}>
                          {instance.instanceName} ({instance.phoneNumber || 'No conectado'})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Nombre de Campaña *</label>
                  <Input
                    placeholder="Ej: Promoción de Verano"
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Mensaje *</label>
                  <Textarea
                    placeholder="Escribe el mensaje que deseas enviar"
                    value={campaignMessage}
                    onChange={(e) => setCampaignMessage(e.target.value)}
                    rows={5}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Selecciona Contactos *</label>
                  <div className="border rounded-lg p-4 max-h-48 overflow-y-auto space-y-2">
                    {contacts?.map((contact) => (
                      <label key={contact.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedContacts.includes(contact.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedContacts([...selectedContacts, contact.id]);
                            } else {
                              setSelectedContacts(selectedContacts.filter(id => id !== contact.id));
                            }
                          }}
                          className="rounded"
                        />
                        <span className="text-sm">
                          {contact.name} ({contact.phoneNumber})
                        </span>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {selectedContacts.length} contacto(s) seleccionado(s)
                  </p>
                </div>

                <Button
                  onClick={handleCreateCampaign}
                  disabled={createMutation.isPending}
                  className="w-full"
                >
                  {createMutation.isPending ? 'Creando...' : 'Crear Campaña'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Campaigns List */}
        {isLoading ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">Cargando campañas...</p>
            </CardContent>
          </Card>
        ) : campaigns && campaigns.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((campaign) => (
              <Card key={campaign.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{campaign.name}</CardTitle>
                      <CardDescription className="mt-2">
                        {getStatusBadge(campaign.status)}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm">
                    <p className="text-muted-foreground">Destinatarios: {campaign.totalRecipients}</p>
                    <p className="text-muted-foreground">Enviados: {campaign.sentCount}</p>
                    <p className="text-muted-foreground">Fallidos: {campaign.failedCount}</p>
                  </div>

                  {campaign.description && (
                    <p className="text-sm text-muted-foreground">{campaign.description}</p>
                  )}

                  <div className="flex gap-2 pt-4">
                    {campaign.status === 'draft' && (
                      <>
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => startMutation.mutate({ campaignId: campaign.id })}
                          disabled={startMutation.isPending}
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Iniciar
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                    {campaign.status === 'running' && (
                      <Button variant="outline" size="sm" className="flex-1">
                        <Pause className="h-4 w-4 mr-2" />
                        Pausar
                      </Button>
                    )}
                    <Button variant="outline" size="sm">
                      <BarChart3 className="h-4 w-4" />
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
                No tienes campañas creadas
              </p>
              <Button onClick={() => setIsOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Primera Campaña
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
