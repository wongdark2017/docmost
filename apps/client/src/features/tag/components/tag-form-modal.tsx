import { useEffect } from 'react';
import {
  Modal,
  TextInput,
  Button,
  Stack,
  Group,
  ColorInput,
} from '@mantine/core';
import { useForm, zodResolver } from '@mantine/form';
import { z } from 'zod';
import { Tag } from '../types/tag.types';
import { useCreateTag, useUpdateTag } from '../queries/tag-query';

const tagSchema = z.object({
  name: z
    .string()
    .min(1, '标签名称不能为空')
    .max(50, '标签名称不能超过50个字符'),
  color: z.string().optional(),
});

type TagFormValues = z.infer<typeof tagSchema>;

interface TagFormModalProps {
  opened: boolean;
  onClose: () => void;
  tag?: Tag | null;
}

export function TagFormModal({ opened, onClose, tag }: TagFormModalProps) {
  const createTagMutation = useCreateTag();
  const updateTagMutation = useUpdateTag();

  const form = useForm<TagFormValues>({
    validate: zodResolver(tagSchema),
    initialValues: {
      name: '',
      color: '',
    },
  });

  useEffect(() => {
    if (tag) {
      form.setValues({
        name: tag.name,
        color: tag.color || '',
      });
    } else {
      form.reset();
    }
  }, [tag, opened]);

  const handleSubmit = async (values: TagFormValues) => {
    try {
      if (tag) {
        await updateTagMutation.mutateAsync({
          tagId: tag.id,
          data: {
            name: values.name,
            color: values.color || undefined,
          },
        });
      } else {
        await createTagMutation.mutateAsync({
          name: values.name,
          color: values.color || undefined,
        });
      }
      form.reset();
      onClose();
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const isLoading = createTagMutation.isPending || updateTagMutation.isPending;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={tag ? '编辑标签' : '创建标签'}
      centered
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput
            label="标签名称"
            placeholder="输入标签名称"
            required
            {...form.getInputProps('name')}
          />

          <ColorInput
            label="标签颜色"
            placeholder="选择颜色（可选）"
            format="hex"
            swatches={[
              '#FF5733',
              '#3498DB',
              '#2ECC71',
              '#F39C12',
              '#9B59B6',
              '#E74C3C',
              '#1ABC9C',
              '#34495E',
              '#E67E22',
              '#95A5A6',
            ]}
            {...form.getInputProps('color')}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="subtle" onClick={onClose} disabled={isLoading}>
              取消
            </Button>
            <Button type="submit" loading={isLoading}>
              {tag ? '更新' : '创建'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
