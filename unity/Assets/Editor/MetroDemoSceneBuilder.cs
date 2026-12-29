#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace MetroLife.Editor
{
    public static class MetroDemoSceneBuilder
    {
        [MenuItem("Metro Life/Create Demo Scene")]
        public static void Create()
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);
            GameObject ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
            ground.name = "City Ground";
            ground.transform.localScale = new Vector3(30f, 1f, 30f);
            ground.GetComponent<Renderer>().sharedMaterial = MakeMaterial(new Color(0.34f, 0.43f, 0.31f));

            for (int i = -4; i <= 4; i++)
            {
                GameObject road = GameObject.CreatePrimitive(PrimitiveType.Cube);
                road.name = "Road Segment";
                road.transform.position = new Vector3(i * 18f, 0.02f, 0f);
                road.transform.localScale = new Vector3(16f, 0.08f, 7f);
                road.GetComponent<Renderer>().sharedMaterial = MakeMaterial(new Color(0.16f, 0.18f, 0.2f));
            }

            GameObject player = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            player.name = "Metro Player";
            player.transform.position = new Vector3(0f, 1f, -3f);
            Object.DestroyImmediate(player.GetComponent<CapsuleCollider>());
            var controller = player.AddComponent<CharacterController>();
            controller.height = 2f;
            controller.radius = 0.38f;
            player.AddComponent<MetroPlayerController>();

            Camera cam = Camera.main;
            if (cam != null)
            {
                cam.transform.position = new Vector3(0f, 5f, -10f);
                var follow = cam.gameObject.AddComponent<MetroFollowCamera>();
                follow.SetTarget(player.transform);
                player.GetComponent<MetroPlayerController>().SetCamera(cam.transform);
            }

            GameObject state = new GameObject("Metro Life State");
            state.AddComponent<MetroLifeStateController>();

            for (int i = 0; i < 6; i++)
            {
                GameObject block = GameObject.CreatePrimitive(PrimitiveType.Cube);
                block.name = "Building Block";
                block.transform.position = new Vector3((i - 3) * 7f, 2f, 9f);
                block.transform.localScale = new Vector3(5f, 4f + (i % 3) * 2f, 5f);
                block.GetComponent<Renderer>().sharedMaterial = MakeMaterial(new Color(0.55f + i * 0.035f, 0.55f, 0.52f));
            }

            string folder = "Assets/Scenes";
            if (!AssetDatabase.IsValidFolder(folder)) AssetDatabase.CreateFolder("Assets", "Scenes");
            EditorSceneManager.SaveScene(scene, folder + "/MetroLifeDemo.unity");
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(folder + "/MetroLifeDemo.unity", true) };
            Debug.Log("Metro Life demo scene created. This is a greybox foundation, not the final art build.");
        }

        private static Material MakeMaterial(Color color)
        {
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null) shader = Shader.Find("Standard");
            Material material = new Material(shader);
            material.color = color;
            return material;
        }
    }
}
#endif
