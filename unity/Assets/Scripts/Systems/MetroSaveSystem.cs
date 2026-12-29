using System.IO;
using UnityEngine;

namespace MetroLife
{
    public static class MetroSaveSystem
    {
        private const string FileName = "metro-life-save.json";
        private static string SavePath => Path.Combine(Application.persistentDataPath, FileName);

        public static bool Save(MetroLifeState state)
        {
            if (state == null) return false;
            try
            {
                string json = JsonUtility.ToJson(state, true);
                string temp = SavePath + ".tmp";
                File.WriteAllText(temp, json);
                if (File.Exists(SavePath)) File.Copy(SavePath, SavePath + ".bak", true);
                if (File.Exists(SavePath)) File.Delete(SavePath);
                File.Move(temp, SavePath);
                return true;
            }
            catch (System.Exception ex) { Debug.LogError("Metro save failed: " + ex.Message); return false; }
        }

        public static MetroLifeState Load()
        {
            try
            {
                if (!File.Exists(SavePath)) return new MetroLifeState();
                MetroLifeState data = JsonUtility.FromJson<MetroLifeState>(File.ReadAllText(SavePath));
                return data ?? new MetroLifeState();
            }
            catch (System.Exception ex)
            {
                Debug.LogError("Metro load failed: " + ex.Message);
                return new MetroLifeState();
            }
        }
    }
}
