import ast
import unittest
from pathlib import Path
from types import SimpleNamespace as NS

source = Path(__file__).parents[1] / 'custom_components/p4_doorbell/controller.py'
tree = ast.parse(source.read_text(encoding='utf-8'))
tree.body = [n for n in tree.body if not (isinstance(n, ast.ImportFrom) and n.module.startswith('homeassistant'))]
scope = {}
exec(compile(tree, str(source), 'exec'), scope)
Controller, Error = scope['Controller'], scope['DoorbellError']

class Tests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.data = {'kind':'ring','name':'P4-dvere-12345678','members':['endpoint-a'],'enabled':True}
        self.entries = [NS(subentries={'g':NS(subentry_type='group',data=self.data)})]
        entities = [NS(platform='voip_stack', disabled_by=None, entity_id='sensor.a',domain='sensor',unique_id='a_call_state'),
                    NS(platform='voip_stack', disabled_by=None, entity_id='switch.a',domain='switch',unique_id='a_auto_answer')]
        scope['er'] = NS(async_get=lambda h:None,async_entries_for_device=lambda r,d:entities)
        scope['dr'] = NS(async_get=lambda h:NS(async_get=lambda d:NS(name='Panel',name_by_user=None)))
        self.states = {'sensor.a':NS(state='idle',attributes={'endpoint_kind':'sip_account','endpoint_id':'endpoint-a'}),
                       'switch.a':NS(state='off',attributes={}), 'sensor.door':NS(state='idle',attributes={})}
        hass = NS(states=NS(get=self.states.get), config_entries=NS(async_entries=lambda d:self.entries),
                  services=NS(has_service=lambda d,n:True))
        self.c = Controller(hass,NS(entry_id='12345678zz',data={'receivers':['account-a'],'door_state':'sensor.door'}))

    def test_native_account_without_text_group(self):
        phone = self.c.phones()[0]
        self.assertTrue(phone['native_group'])
        self.assertEqual(phone['groups'],[self.c.group])

    def test_missing_or_ambiguous_group_rejected(self):
        for entries in ([], self.entries * 2):
            self.c.hass.config_entries.async_entries = lambda d, entries=entries:entries
            with self.assertRaises(Error): self.c.phones()

    def test_wrong_extra_or_nested_members_rejected(self):
        for members in ([], ['endpoint-b'], ['endpoint-a','endpoint-b'], ['nested-group'], 'endpoint-a'):
            self.data['members'] = members
            with self.assertRaises(Error): self.c.phones()

    def test_disabled_or_forwarding_group_rejected(self):
        self.data['enabled']=False
        with self.assertRaises(Error): self.c.phones()
        self.data.update(enabled=True,fallback='elsewhere')
        with self.assertRaises(Error): self.c.phones()

    async def test_native_enroll_never_rewrites_other_memberships(self):
        async def forbidden(*args): self.fail('unexpected service mutation')
        self.c.service = forbidden
        await self.c.enroll(None)
        self.assertIn('ověřeny',self.c.status)
        self.assertEqual(self.data['members'],['endpoint-a'])

    def test_legacy_missing_entity_is_not_silently_accepted(self):
        self.c.hass.services.has_service=lambda d,n:False
        with self.assertRaises(Error): self.c.phones()

if __name__ == '__main__': unittest.main()
