import React from 'react';
import { observer } from 'mobx-react-lite';
import { Button } from '@/ui/components/button';
import { Input } from '@/ui/components/input';
import { Label } from '@/ui/components/label';
import { Card, CardContent } from '@/ui/components/card';
import { AdminHeaderContainer } from '@/features/shared/components/admin-containers/admin-page-header-container';
import { AdminPageTitle } from '@/features/shared/components/admin-containers/admin-page-title';
import { AdminScrollableContainer } from '@/features/shared/components/admin-containers/admin-scrollable-container';
import { MessageCircle } from 'lucide-react';
import { useWhatsAppConfigurationStore, WhatsAppConfigurationContext } from './context';
import { WhatsAppConfigurationStore } from './store';

const WhatsAppConfigurationForm: React.FC = observer(() => {
  const store = useWhatsAppConfigurationStore();

  const handleChange = (field: keyof typeof store.config, value: string) => {
    store.setConfig(field, value);
  };

  const formFields = [
    { id: 'provider' as const, label: 'Provider', placeholder: 'Enter your Whatssapp Provider name' },
    { id: 'apiToken' as const, label: 'API Token', placeholder: 'Enter your API Key' },
    { id: 'senderNumber' as const, label: 'Sender Number', placeholder: 'Enter your sender phone number' },
    { id: 'testRecipientNumber' as const, label: 'Test Recipient Number', placeholder: 'Enter your recivers phoner number' },
  ];

  return (
    <div className="w-full">
      <AdminHeaderContainer>
        <AdminPageTitle title="WhatsApp Configuration" icon={MessageCircle} />
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={store.testConfiguration}
            disabled={store.isTesting}
          >
            {store.isTesting ? 'Testing...' : 'Test Configuration'}
          </Button>
          <Button
            onClick={store.saveSettings}
            disabled={!store.isTested || store.isSaving}
            title={!store.isTested ? 'Test configuration before saving' : ''}
          >
            {store.isSaving ? 'Saving...' : 'Save Configuration'}
          </Button>
        </div>
      </AdminHeaderContainer>

      <AdminScrollableContainer className="p-6">
        <Card className="shadow-sm border border-gray-200 rounded-xl w-full max-w-3xl mx-auto">
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {formFields.map(({ id, label, placeholder }) => (
                <div key={id}>
                  <Label htmlFor={id}>{label}</Label>
                  <Input
                    id={id}
                    value={store.config[id]}
                    onChange={(e) => handleChange(id, e.target.value)}
                    placeholder={placeholder}
                    className="mt-1"
                  />
                  {store.errors[id] && (
                    <p className="text-destructive text-sm mt-1">
                      {store.errors[id]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </AdminScrollableContainer>
    </div>
  );
});

const WhatsAppConfigurationPage: React.FC = () => {
  const store = React.useMemo(() => new WhatsAppConfigurationStore(), []);

  return (
    <WhatsAppConfigurationContext.Provider value={store}>
      <WhatsAppConfigurationForm />
    </WhatsAppConfigurationContext.Provider>
  );
};

export default WhatsAppConfigurationPage;