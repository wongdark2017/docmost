import { Modal, Text, Button, Group, Stack, Alert } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import { Tag } from '../types/tag.types';
import { useTagUsage } from '../queries/tag-query';

interface DeleteTagModalProps {
  opened: boolean;
  onClose: () => void;
  tag: Tag | null;
  onConfirm: () => void;
  isDeleting: boolean;
}

export function DeleteTagModal({
  opened,
  onClose,
  tag,
  onConfirm,
  isDeleting,
}: DeleteTagModalProps) {
  const { data: usageData } = useTagUsage(tag?.id || '');

  if (!tag) return null;

  const usageCount = usageData?.count || 0;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="删除标签"
      centered
    >
      <Stack gap="md">
        <Alert
          icon={<IconAlertTriangle size={16} />}
          title="警告"
          color="red"
        >
          此操作无法撤销
        </Alert>

        <Text>
          确定要删除标签 <strong>"{tag.name}"</strong> 吗？
        </Text>

        {usageCount > 0 && (
          <Alert color="yellow" title="使用情况">
            此标签正在被 <strong>{usageCount}</strong> 个页面使用。
            删除后，这些页面将不再显示此标签。
          </Alert>
        )}

        <Group justify="flex-end" mt="md">
          <Button
            variant="subtle"
            onClick={onClose}
            disabled={isDeleting}
          >
            取消
          </Button>
          <Button
            color="red"
            onClick={onConfirm}
            loading={isDeleting}
          >
            确认删除
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
