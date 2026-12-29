# nestjs-rest-api-engineering

`configureHttp` already sets the prefix `/api/v1`, the trace header, the 16 kB JSON body, the validation pipe and the error answer. A controller adds none of these.

```ts
@Controller('notes')
class NoteController {
  constructor(private readonly notes: NoteService) {}

  @Post()
  create(@Body({ schema: createNoteSchema }) body: CreateNote): Promise<Note> {
    return this.notes.create(body);
  }

  @Get()
  async list(): Promise<NoteList> {
    return { items: await this.notes.list() };
  }
}
```

- A `@Post` answers 201. A list is an object (`{ items: [] }`), so that a next page can be added without breaking a client.
- An ID in the path: `@Param('id', ParseUUIDPipe)`. A header is not checked by the pipe: parse it yourself, as `keyFrom` in `stock.module.ts`.
- What is returned is sent as it is. Return the contract shape, never the row.
- A row that is not there, or belongs to another tenant: the same `NotFoundException`.
- **Every list has a limit.** `tenantRows.find(order, take, where)` asks for one. Order by a time **and** the `id`, or two rows of one moment change places. A next page asks for what is older than the last row shown; how a time is read back and compared: `ak-database`, entity mapping.
- A POST whose repetition costs money, sends something out or creates what must not exist twice takes an `Idempotency-Key`, unique for each tenant in the database, as in the stock sample. Any other create may go without; say in its contract that a double send makes two. The `notes` create above is such a create.
- No rule in a controller. It names the address, checks the input and calls one method.

OpenAPI is not set up. What clients may rely on and how it changes: `ak-api`.

Source: <https://docs.nestjs.com/application/validation> (Context7 `/nestjs/docs.nestjs.com`, current pages, read 2026-12-28).
