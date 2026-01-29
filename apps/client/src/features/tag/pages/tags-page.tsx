import { useState } from 'react';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Badge,
  ActionIcon,
  Table,
  Loader,
  Center,
  Paper,
  TextInput,
  Pagination,
} from '@mantine/core';
import { IconPlus, IconEdit, IconTrash, IconSearch, IconTag } from '@tabler/icons-react';
import { useTags, useDeleteTag } from '../queries/tag-query';
import { Tag } from '../types/tag.types';
import { TagFormModal } from '../components/tag-form-modal';
import { DeleteTagModal } from '../components/delete-tag-modal';

export function TagsPage() {
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<Tag | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const { data, isLoading } = useTags(page, 50);
  const deleteTagMutation = useDeleteTag();

  const handleCreateTag = () => {
    setSelectedTag(null);
    setIsFormModalOpen(true);
  };

  const handleEditTag = (tag: Tag) => {
    setSelectedTag(tag);
    setIsFormModalOpen(true);
  };

  const handleDeleteTag = (tag: Tag) => {
    setSelectedTag(tag);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedTag) {
      await deleteTagMutation.mutateAsync(selectedTag.id);
      setIsDeleteModalOpen(false);
      setSelectedTag(null);
    }
  };

  const filteredTags = data?.items.filter((tag) =>
    tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between">
          <div>
            <Title order={2}>标签管理</Title>
            <Text c="dimmed" size="sm" mt={4}>
              管理工作空间的所有标签
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={handleCreateTag}
          >
            创建标签
          </Button>
        </Group>

        {/* Search */}
        <Paper p="md" withBorder>
          <TextInput
            placeholder="搜索标签..."
            leftSection={<IconSearch size={16} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.currentTarget.value)}
          />
        </Paper>

        {/* Tags Table */}
        <Paper withBorder>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>标签</Table.Th>
                <Table.Th>颜色</Table.Th>
                <Table.Th>创建时间</Table.Th>
                <Table.Th>更新时间</Table.Th>
                <Table.Th style={{ width: 120 }}>操作</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filteredTags && filteredTags.length > 0 ? (
                filteredTags.map((tag) => (
                  <Table.Tr key={tag.id}>
                    <Table.Td>
                      <Group gap="xs">
                        <IconTag size={16} />
                        <Text fw={500}>{tag.name}</Text>
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      {tag.color ? (
                        <Group gap="xs">
                          <Badge
                            color={tag.color}
                            variant="filled"
                            size="sm"
                          >
                            {tag.color}
                          </Badge>
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: 4,
                              backgroundColor: tag.color,
                              border: '1px solid #dee2e6',
                            }}
                          />
                        </Group>
                      ) : (
                        <Text c="dimmed" size="sm">
                          无
                        </Text>
                      )}
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">
                        {new Date(tag.createdAt).toLocaleDateString('zh-CN')}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">
                        {new Date(tag.updatedAt).toLocaleDateString('zh-CN')}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <ActionIcon
                          variant="subtle"
                          color="blue"
                          onClick={() => handleEditTag(tag)}
                        >
                          <IconEdit size={16} />
                        </ActionIcon>
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          onClick={() => handleDeleteTag(tag)}
                        >
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={5}>
                    <Center py="xl">
                      <Stack align="center" gap="xs">
                        <IconTag size={48} stroke={1.5} opacity={0.3} />
                        <Text c="dimmed">
                          {searchQuery ? '未找到匹配的标签' : '暂无标签'}
                        </Text>
                        {!searchQuery && (
                          <Button
                            variant="light"
                            size="sm"
                            onClick={handleCreateTag}
                          >
                            创建第一个标签
                          </Button>
                        )}
                      </Stack>
                    </Center>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>

          {/* Pagination */}
          {data && data.meta.totalPages > 1 && (
            <Group justify="center" p="md">
              <Pagination
                value={page}
                onChange={setPage}
                total={data.meta.totalPages}
              />
            </Group>
          )}
        </Paper>

        {/* Stats */}
        {data && data.items.length > 0 && (
          <Paper p="md" withBorder>
            <Group gap="xl">
              <div>
                <Text size="sm" c="dimmed">
                  总标签数
                </Text>
                <Text size="xl" fw={700}>
                  {data.meta.total}
                </Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  当前页
                </Text>
                <Text size="xl" fw={700}>
                  {page} / {data.meta.totalPages}
                </Text>
              </div>
            </Group>
          </Paper>
        )}
      </Stack>

      {/* Modals */}
      <TagFormModal
        opened={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setSelectedTag(null);
        }}
        tag={selectedTag}
      />

      <DeleteTagModal
        opened={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedTag(null);
        }}
        tag={selectedTag}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteTagMutation.isPending}
      />
    </Container>
  );
}
