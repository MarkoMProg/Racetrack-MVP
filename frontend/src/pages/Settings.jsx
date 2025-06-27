import { useState, useEffect } from 'react';
import useAuthStore from '../store/authStore';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { Label } from '../components/ui/label';
import { Trash2, Plus, Save } from 'lucide-react';
import SERVER_CONFIG from '../config';

export default function Settings() {
  const { userRole } = useAuthStore();
  const [editingKey, setEditingKey] = useState(null);
  const [newKey, setNewKey] = useState('');
  const [accessKeys, setAccessKeys] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Only allow admin access
  if (userRole !== 'Admin') {
    return (
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground">Only administrators can access this page.</p>
      </div>
    );
  }

  // Fetch access keys from backend
  useEffect(() => {
    const fetchAccessKeys = async () => {
      try {
        const response = await fetch(`${SERVER_CONFIG.getServerUrl()}/api/auth/keys`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setAccessKeys(data.keys || {});
        } else {
          // Fallback to default keys if API not available
          setAccessKeys({
            'admin123': 'Admin',
            'race123': 'Race Control',
            'desk123': 'Front Desk',
            'lap123': 'Lap Tracker',
            'display123': 'Display'
          });
        }
      } catch (error) {
        console.error('Failed to fetch access keys:', error);
        // Fallback to default keys
        setAccessKeys({
          'admin123': 'Admin',
          'race123': 'Race Control',
          'desk123': 'Front Desk',
          'lap123': 'Lap Tracker',
          'display123': 'Display'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchAccessKeys();
  }, []);

  const handleEdit = (key, role) => {
    setEditingKey(key);
    setNewKey(key);
  };

  const handleSave = async () => {
    if (!newKey.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Access key cannot be empty",
      });
      return;
    }

    if (newKey !== editingKey && accessKeys[newKey]) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "This access key already exists",
      });
      return;
    }

    try {
      const response = await fetch(`${SERVER_CONFIG.getServerUrl()}/api/auth/keys`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          oldKey: editingKey,
          newKey: newKey,
          role: accessKeys[editingKey]
        }),
      });

      if (response.ok) {
        setAccessKeys(prev => {
          const updated = { ...prev };
          delete updated[editingKey];
          updated[newKey] = prev[editingKey];
          return updated;
        });
        setEditingKey(null);
        toast({
          title: "Success",
          description: "Access key updated successfully",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to update access key",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update access key",
      });
    }
  };

  const handleCancel = () => {
    setEditingKey(null);
    setNewKey('');
  };

  const handleDelete = async (key) => {
    if (key === 'admin123') {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Cannot delete the admin access key",
      });
      return;
    }

    try {
      const response = await fetch(`${SERVER_CONFIG.getServerUrl()}/api/auth/keys`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ key }),
      });

      if (response.ok) {
        setAccessKeys(prev => {
          const updated = { ...prev };
          delete updated[key];
          return updated;
        });
        toast({
          title: "Success",
          description: "Access key deleted successfully",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to delete access key",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete access key",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Loading...</h1>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Access Key Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage access keys for different user roles
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Access Key</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {Object.entries(accessKeys).map(([key, role]) => (
                  <tr key={key}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        {role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {editingKey === key ? (
                        <Input
                          type="text"
                          value={newKey}
                          onChange={(e) => setNewKey(e.target.value)}
                        />
                      ) : (
                        <span className="font-mono text-sm">{key}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {editingKey === key ? (
                        <div className="flex justify-end gap-2">
                          <Button
                            onClick={handleSave}
                            variant="ghost"
                          >
                            Save
                          </Button>
                          <Button
                            onClick={handleCancel}
                            variant="ghost"
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <Button
                            onClick={() => handleEdit(key, role)}
                            variant="ghost"
                          >
                            Edit
                          </Button>
                          {key !== 'admin123' && (
                            <Button
                              onClick={() => handleDelete(key)}
                              variant="ghost"
                              className="text-destructive hover:text-destructive"
                            >
                              Delete
                            </Button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Important Note</AlertTitle>
        <AlertDescription>
          Changes to access keys will take effect immediately. Make sure to communicate any changes to the affected users.
        </AlertDescription>
      </Alert>
    </div>
  );
} 