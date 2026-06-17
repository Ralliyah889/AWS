import unittest
import json
import datetime
from app import create_app, db
from app.models import User, Product, Warehouse, Inventory, Order, OrderItem

class TestConfig:
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SECRET_KEY = 'testing-key-123'
    JWT_SECRET = 'testing-jwt-secret-123'

class GroceryNowBackendTestCase(unittest.TestCase):
    def setUp(self):
        # Instantiate test client using in-memory DB configuration
        self.app = create_app(TestConfig)
        self.client = self.app.test_client()
        self.app_context = self.app.app_context()
        self.app_context.push()
        
        # Reset DB models (autoseeding is run inside create_app)
        db.create_all()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def get_auth_headers(self, username="admin", password="admin123"):
        # Login and obtain JWT token
        resp = self.client.post('/api/auth/login', json={
            'username': username,
            'password': password
        })
        data = json.loads(resp.data.decode('utf-8'))
        token = data.get('token')
        return {'Authorization': f'Bearer {token}'}

    def test_01_user_authentication(self):
        print("\n[TEST] Verifying user register & authentication endpoints...")
        
        # 1. Test registration
        reg_resp = self.client.post('/api/auth/register', json={
            'username': 'tester',
            'password': 'testpassword',
            'role': 'Operator'
        })
        self.assertEqual(reg_resp.status_code, 201)
        
        # 2. Test duplicate registration block
        dup_resp = self.client.post('/api/auth/register', json={
            'username': 'tester',
            'password': 'testpassword'
        })
        self.assertEqual(dup_resp.status_code, 409)

        # 3. Test Login
        login_resp = self.client.post('/api/auth/login', json={
            'username': 'tester',
            'password': 'testpassword'
        })
        self.assertEqual(login_resp.status_code, 200)
        data = json.loads(login_resp.data.decode('utf-8'))
        self.assertIn('token', data)
        self.assertEqual(data['user']['username'], 'tester')

        # 4. Verify profile lookup using header
        headers = {'Authorization': f"Bearer {data['token']}"}
        prof_resp = self.client.get('/api/auth/profile', headers=headers)
        self.assertEqual(prof_resp.status_code, 200)
        print("[OK] User authentication passes validations.")

    def test_02_product_crud(self):
        print("\n[TEST] Verifying Product registry operations...")
        headers = self.get_auth_headers()

        # 1. Create product
        new_prod = {
            'name': 'Gluten Free Sourdough Bread',
            'sku': 'SKU-BAK-GFS',
            'category': 'Bakery',
            'price': 5.85
        }
        create_resp = self.client.post('/api/products', json=new_prod, headers=headers)
        self.assertEqual(create_resp.status_code, 201)
        p_data = json.loads(create_resp.data.decode('utf-8'))
        self.assertEqual(p_data['product']['name'], 'Gluten Free Sourdough Bread')
        
        # Save registered ID
        prod_id = p_data['product']['id']

        # 2. Query list
        get_resp = self.client.get('/api/products')
        self.assertEqual(get_resp.status_code, 200)
        all_prods = json.loads(get_resp.data.decode('utf-8'))
        self.assertTrue(len(all_prods) > 0)

        # 3. Update details
        edit_resp = self.client.put(f'/api/products/{prod_id}', json={'price': 6.25}, headers=headers)
        self.assertEqual(edit_resp.status_code, 200)
        u_data = json.loads(edit_resp.data.decode('utf-8'))
        self.assertEqual(u_data['product']['price'], 6.25)
        print("[OK] Product CRUD APIs verified successfully.")

    def test_03_inventory_tracking(self):
        print("\n[TEST] Verifying stock inventory allocations & adjustments...")
        headers = self.get_auth_headers()

        # 1. Fetch inventory registry
        inv_resp = self.client.get('/api/inventory')
        self.assertEqual(inv_resp.status_code, 200)
        inv_list = json.loads(inv_resp.data.decode('utf-8'))
        
        # Verify seed records
        self.assertTrue(len(inv_list) > 0)
        east_banana = next(i for i in inv_list if i['product_sku'] == 'SKU-ORG-BAN' and i['warehouse_id'] == 'east')
        initial_stock = east_banana['stock']

        # 2. Adjust stock level (+100 units)
        adjust_resp = self.client.post('/api/inventory/adjust', json={
            'product_id': east_banana['product_id'],
            'warehouse_id': 'east',
            'action': 'add',
            'amount': 100
        }, headers=headers)
        self.assertEqual(adjust_resp.status_code, 200)
        adj_data = json.loads(adjust_resp.data.decode('utf-8'))
        self.assertEqual(adj_data['inventory']['stock'], initial_stock + 100)
        print("[OK] Inventory stock controls verified successfully.")

    def test_04_warehouse_telemetry(self):
        print("\n[TEST] Verifying warehouse telemetry updates and floor optimization...")
        headers = self.get_auth_headers()

        # 1. Query warehouse hubs
        wh_resp = self.client.get('/api/warehouses')
        self.assertEqual(wh_resp.status_code, 200)
        hubs = json.loads(wh_resp.data.decode('utf-8'))
        self.assertEqual(len(hubs), 4) # east, west, central, south

        # 2. Defragment Floor space trigger
        east_hub = hubs[0]
        initial_cap = east_hub['capacity']
        
        opt_resp = self.client.post(f"/api/warehouses/{east_hub['id']}/defragment", headers=headers)
        self.assertEqual(opt_resp.status_code, 200)
        opt_data = json.loads(opt_resp.data.decode('utf-8'))
        self.assertEqual(opt_data['warehouse']['capacity'], initial_cap - 5)
        print("[OK] Warehouse telemetry checks passed successfully.")

    def test_05_order_dispatch_workflow(self):
        print("\n[TEST] Verifying Order generation, inventory verification, and milestones...")
        headers = self.get_auth_headers()

        # Check initial inventory levels for organic banana
        ban_inv = Inventory.query.filter_by(product_id=1, warehouse_id='east').first()
        initial_stock = ban_inv.stock

        # 1. Create order checking auto-deductions (banana ID: 1)
        new_order = {
            'customer': 'Super Fresh Foods NY',
            'destination': '44 Transit Way, Elizabeth, NJ',
            'warehouse_id': 'east',
            'items': [
                {'product_id': 1, 'quantity': 50}
            ]
        }
        order_resp = self.client.post('/api/orders', json=new_order, headers=headers)
        self.assertEqual(order_resp.status_code, 201)
        o_data = json.loads(order_resp.data.decode('utf-8'))
        order_id = o_data['order']['id']

        # Confirm stock was reserved / subtracted
        db.session.refresh(ban_inv)
        self.assertEqual(ban_inv.stock, initial_stock - 50)

        # 2. Test status milestone advancement
        adv_resp = self.client.post(f'/api/orders/{order_id}/advance', headers=headers)
        self.assertEqual(adv_resp.status_code, 200)
        self.assertEqual(json.loads(adv_resp.data.decode('utf-8'))['order']['status'], 'Packing')

        # 3. Test cancel restock restoration
        cancel_resp = self.client.post(f'/api/orders/{order_id}/cancel', headers=headers)
        self.assertEqual(cancel_resp.status_code, 200)
        
        # Verify stock was returned
        db.session.refresh(ban_inv)
        self.assertEqual(ban_inv.stock, initial_stock)
        print("[OK] Order fulfillment validations passed successfully.")

    def test_06_dashboard_analytics_kpis(self):
        print("\n[TEST] Verifying Analytics KPIs and reporting aggregations...")
        
        # 1. Fetch KPI metrics
        kpi_resp = self.client.get('/api/analytics/kpis')
        self.assertEqual(kpi_resp.status_code, 200)
        kpis = json.loads(kpi_resp.data.decode('utf-8'))
        self.assertIn('revenue', kpis)
        self.assertIn('active_shipments', kpis)

        # 2. Fetch compile report portal
        rep_resp = self.client.get('/api/analytics/report?type=inventory&timeframe=30d')
        self.assertEqual(rep_resp.status_code, 200)
        rep_data = json.loads(rep_resp.data.decode('utf-8'))
        self.assertIn('rows_count', rep_data)
        self.assertEqual(rep_data['label_description'], 'Avg Stock Turn Days')
        print("[OK] Analytics integrations verified successfully.")

if __name__ == '__main__':
    unittest.main()
