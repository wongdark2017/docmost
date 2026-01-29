import { useState, useMemo } from 'react';
import {
  MultiSelect,
  MultiSelectProps,
  Loader,
  Group,
  Text,
  Box,
  Button,
  Stack,
} from '@mantine/core';
import { IconTag, IconPlus } from '@tabler/icons-react';
import { useTags, useCreateTag } from '../queries/tag-query';
import { Tag } from '../types/tag.types';

interface TagSelectorProps extends Omit<MultiSelectProps, 'data' | 'value' | 'onChange'> {
  value: string[];
  onChange: (tagIds: string[]) => void;
  pageId?: string;
}

export function TagSelector({
  value,
  onChange,
  pageId,
  ...props
}: TagSelectorProps) {
  const [searchValue, setSearchValue] = useState('');
  const { data: tagsData, isLoading } = useTags(1, 100);
  const createTagMutation = useCreateTag();

  const tags = tagsData?.items || [];

  const selectData = useMemo(() => {
    return tags.map((tag) => ({
      value: tag.id,
      label: tag.name,
      color: tag.color || undefined,
    }));
  }, [tags]);

  // 检查搜索值是否匹配现有标签
  const searchValueMatchesExistingTag = useMemo(() => {
    if (!searchValue.trim()) return true;
    return tags.some(
      (tag) => tag.name.toLowerCase() === searchValue.toLowerCase()
    );
  }, [searchValue, tags]);

  const handleCreateTag = async () => {
    if (!searchValue.trim() || searchValueMatchesExistingTag) return;

    try {
      const newTag = await createTagMutation.mutateAsync({
        name: searchValue.trim(),
      });
      // 自动选中新创建的标签
      onChange([...value, newTag.id]);
      setSearchValue('');
    } catch (error) {
      // 错误已在mutation中处理
    }
  };

  const renderOption = ({ option }: any) => {
    const tag = tags.find((t) => t.id === option.value);
    if (!tag) return option.label;

    return (
      <Group gap="xs">
        <Box
          style={{
            width: 12,
            height: 12,
            borderRadius: 2,
            backgroundColor: tag.color || '#868e96',
          }}
        />
        <Text size="sm">{tag.name}</Text>
      </Group>
    );
  };

  const renderValue = ({ value: tagId }: any) => {
    const tag = tags.find((t) => t.id === tagId);
    if (!tag) return tagId;

    return (
      <Group gap="xs">
        <Box
          style={{
            width: 10,
            height: 10,
            borderRadius: 2,
            backgroundColor: tag.color || '#868e96',
          }}
        />
        <Text size="sm">{tag.name}</Text>
      </Group>
    );
  };

  return (
    <Stack gap="xs">
      <MultiSelect
        data={selectData}
        value={value}
        onChange={onChange}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        placeholder="选择标签..."
        searchable
        clearable
        leftSection={<IconTag size={16} />}
        rightSection={isLoading ? <Loader size="xs" /> : undefined}
        renderOption={renderOption}
        maxDropdownHeight={300}
        comboboxProps={{ shadow: 'md' }}
        {...props}
      />

      {/* 显示创建新标签按钮 */}
      {searchValue.trim() && !searchValueMatchesExistingTag && (
        <Button
          variant="light"
          size="xs"
          leftSection={<IconPlus size={14} />}
          onClick={handleCreateTag}
          loading={createTagMutation.isPending}
          fullWidth
        >
          创建标签 "{searchValue.trim()}"
        </Button>
      )}
    </Stack>
  );
}
