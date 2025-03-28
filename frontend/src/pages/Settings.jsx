import { useState } from 'react';
import useMockStore from '../store/mockStore';
import { ROLES } from '../utils/lib';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export default function Settings() {
  const { userRole, accessKeys, updateAccessKey, deleteAccessKey } = useMockStore();
  const [editingKey, setEditingKey] = useState(null);
  const [newKey, setNewKey] = useState('');
  const { toast } = useToast();

  // Only allow admin access
  if (userRole !== ROLES.ADMIN) {
    return (
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground">Only administrators can access this page.</p>
      </div>
    );
  }

  const handleEdit = (key, role) => {
    setEditingKey(key);
    setNewKey(key);
  };

  const handleSave = () => {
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

    const success = updateAccessKey(editingKey, newKey);
    if (success) {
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
  };

  const handleCancel = () => {
    setEditingKey(null);
    setNewKey('');
  };

  const handleDelete = (key) => {
    if (key === 'admin123') {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Cannot delete the admin access key",
      });
      return;
    }

    const success = deleteAccessKey(key);
    if (success) {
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
  };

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