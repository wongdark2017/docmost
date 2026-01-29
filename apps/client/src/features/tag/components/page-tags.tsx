import { useState, useEffect } from 'react';
import {
  Group,
  Stack,
  Text,
  ActionIcon,
  Popover,
  Button,
  Box,
  CloseButton,
} from '@mantine/core';
import { IconTag, IconPlus } from '@tabler/icons-react';
import { usePageTags, useSetPageTags } from '../queries/tag-query';
import { TagBadge } from './tag-badge';
import { TagSelector } from './tag-selector';

interface PageTagsProps {
  pageId: string;
}

export function PageTags({ pageId }: PageTagsProps) {
  const { data: tags, isLoading } = usePageTags(pageId);
  const setPageTagsMutation = useSetPageTags();
  const [opened, setOpened] = useState(false);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  useEffect(() => {
    if (tags) {
      setSelectedTagIds(tags.map((tag) => tag.id));
    }
  }, [tags]);

  const handleSave = async () => {
    await setPageTagsMutation.mutateAsync({
      pageId,
      data: { tagIds: selectedTagIds },
    });
    setOpened(false);
  };

  const handleRemoveTag = async (tagId: string) => {
    const newTagIds = selectedTagIds.filter((id) => id !== tagId);
    await setPageTagsMutation.mutateAsync({
      pageId,
      data: { tagIds: newTagIds },
    });
  };

  if (isLoading) {
    return null;
  }

  return (
    <Group gap="xs" align="center">
      {tags && tags.length > 0 && (
        <Group gap="xs">
          {tags.map((tag) => (
            <Box key={tag.id} style={{ position: 'relative' }}>
              <TagBadge tag={tag} />
              <CloseButton
                size="xs"
                style={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  backgroundColor: 'white',
                  borderRadius: '50%',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                }}
                onClick={() => handleRemoveTag(tag.id)}
              />
            </Box>
          ))}
        </Group>
      )}

      <Popover
        opened={opened}
        onChange={setOpened}
        position="bottom-start"
        withArrow
        shadow="md"
      >
        <Popover.Target>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            onClick={() => setOpened(!opened)}
          >
            <IconPlus size={14} />
          </ActionIcon>
        </Popover.Target>

        <Popover.Dropdown>
          <Stack gap="md" style={{ width: 300 }}>
            <Text size="sm" fw={500}>
              管理标签
            </Text>

            <TagSelector
              value={selectedTagIds}
              onChange={setSelectedTagIds}
              pageId={pageId}
            />

            <Group justify="flex-end" gap="xs">
              <Button
                variant="subtle"
                size="xs"
                onClick={() => setOpened(false)}
              >
                取消
              </Button>
              <Button
                size="xs"
                onClick={handleSave}
                loading={setPageTagsMutation.isPending}
              >
                保存
              </Button>
            </Group>
          </Stack>
        </Popover.Dropdown>
      </Popover>
    </Group>
  );
}
